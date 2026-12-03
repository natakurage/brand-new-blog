"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { verticalParam } from "@/lib/site/href";
import { MdAutoStories, MdClose, MdViewColumn } from "react-icons/md";
import { Box, pageIndexAt, pageStarts } from "@/lib/site/pageBreaks";

type Mode = "scroll" | "page";

const MODE_LABELS: Record<Mode, string> = { scroll: "スクロール", page: "ページめくり" };
const MODE_ICONS: Record<Mode, React.ReactNode> = { scroll: <MdViewColumn size={18} />, page: <MdAutoStories size={18} /> };
const MODE_KEY = "vertical-viewer-mode";

// 保存を禁じたブラウザでは localStorage に触れるだけで例外になるので、そのときはページを開いている間だけ覚える
let unsavedMode: Mode = "scroll";

const loadMode = (): Mode => {
  try {
    return localStorage.getItem(MODE_KEY) === "page" ? "page" : "scroll";
  } catch {
    return unsavedMode;
  }
};

const isOpenInUrl = () => new URLSearchParams(location.search).has(verticalParam);

// 開いているかどうかは URL、読み方は localStorage を正本にする。どちらも書き換えても知らせが来ないので、書き換えたら自分で知らせる
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
const subscribe = (listener: () => void) => {
  listeners.add(listener);
  window.addEventListener("popstate", listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("popstate", listener);
    window.removeEventListener("storage", listener);
  };
};

const saveMode = (mode: Mode) => {
  try {
    localStorage.setItem(MODE_KEY, mode);
  } catch {
    unsavedMode = mode;
  }
  notify();
};

// vertical-rl では右端が始まりで、読み進めるほど scrollLeft が負に大きくなる
const offsetOf = (element: HTMLElement): number => -element.scrollLeft;

const progressOf = (element: HTMLElement): number => {
  const range = element.scrollWidth - element.clientWidth;
  return range > 0 ? Math.min(100, Math.max(0, Math.round((offsetOf(element) / range) * 100))) : 100;
};

const boxesOf = (scroller: HTMLElement): Box[] => {
  const origin = scroller.getBoundingClientRect().right + offsetOf(scroller);
  const rects: DOMRect[] = [];
  const range = document.createRange();
  const walker = document.createTreeWalker(scroller, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    range.selectNodeContents(node);
    rects.push(...range.getClientRects());
  }
  for (const element of scroller.querySelectorAll("img, svg, video, audio, iframe, canvas")) {
    rects.push(element.getBoundingClientRect());
  }
  return rects.filter((rect) => rect.width > 0).map((rect) => ({ start: origin - rect.right, end: origin - rect.left }));
};

// Tailwind v4 の inset-x・px は inline の向き（縦書きでは上下）に効くので、位置と内側の余白は物理的な向きで書く。
// typography の余白は上下（物理的な向き）に付いているので、my-*（margin-block）で行を並べる向きの余白に置き換える
const bodyClass = [
  "fixed top-12 bottom-0 [writing-mode:vertical-rl] font-mincho",
  "[&>.prose]:m-0 [&>.prose]:max-h-[40em] [&>.prose]:text-lg [&>.prose]:leading-[1.9]",
  "[&_:is(p,ul,ol,blockquote,figure,pre,table)]:my-5 [&_:is(h2,h3,h4)]:[margin-block:2em_1em] [&_hr]:my-12",
  "[&_img]:max-h-full [&_img]:w-auto [&_.tcy]:[text-combine-upright:all]",
].join(" ");

// スクロール式は端まで本文を流し、ページめくり式はページの外の行が見えないよう、左右の余白をスクロールの外に置く
const modeClass: Record<Mode, string> = {
  scroll: "left-0 right-0 [padding:2rem_max(1.5rem,4vw)] overflow-x-auto overflow-y-hidden overscroll-contain",
  page: "[left:max(1.5rem,4vw)] [right:max(1.5rem,4vw)] [padding:2rem_0] overflow-hidden touch-pinch-zoom",
};

// Next は history.replaceState をルーターに取り込むので、直接呼んでよい
const reflectInUrl = (open: boolean) => {
  const url = new URL(location.href);
  if (open) {
    url.searchParams.set(verticalParam, "");
  } else {
    url.searchParams.delete(verticalParam);
  }
  history.replaceState(null, "", url);
  notify();
};

// 閉じているときは本文としてページの中にあるので、<dialog> の showModal は使えない。外側を inert にして同じ効果を得る
const inertOutside = (element: HTMLElement): (() => void) => {
  const made: HTMLElement[] = [];
  for (let node = element; node.parentElement && node !== document.body; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling !== node && sibling instanceof HTMLElement && !sibling.inert) {
        sibling.inert = true;
        made.push(sibling);
      }
    }
  }
  return () => made.forEach((sibling) => { sibling.inert = false; });
};

// toolbar と end は開いている間だけ描く
export default function VerticalViewer({ title, toolbar, end, children }: {
  title: string;
  toolbar?: React.ReactNode;
  end?: React.ReactNode;
  children: React.ReactNode;
}) {
  // 作り置くときは URL も localStorage も読めない
  const open = useSyncExternalStore(subscribe, isOpenInUrl, () => false);
  const mode = useSyncExternalStore<Mode>(subscribe, loadMode, () => "scroll");
  const [progress, setProgress] = useState(0);
  const [page, setPage] = useState({ index: 0, count: 1 });
  const bodyRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const body = bodyRef.current;
    const dialog = body?.parentElement;
    if (!open || !body || !dialog) {
      return;
    }
    const root = document.documentElement;
    const openButton = openButtonRef.current;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    const restoreOutside = inertOutside(dialog);
    body.scrollLeft = 0;
    // 前のフォーカスがないとき（URL から開いた・隣の話へ移った・開いたボタンが inert で外れた）は、マウスで開いてもキーボードの操作とみなされて枠が出る
    body.focus({ preventScroll: true, focusVisible: false });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        reflectInUrl(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => {
      root.style.overflow = previousOverflow;
      restoreOutside();
      document.removeEventListener("keydown", onKeyDown);
      openButton?.focus({ preventScroll: true });
    };
  }, [open]);

  useEffect(() => {
    const body = bodyRef.current;
    if (!open || !body) {
      return;
    }

    let starts = [0];
    let index = 0;
    // 次のページの最初の行は、今のページの左端にも一部が入ってしまうので隠す
    const hideNextPage = () => {
      const next = starts[index + 1] ?? Infinity;
      const hidden = body.clientWidth - (next - offsetOf(body));
      body.style.clipPath = hidden > 0 ? `inset(0 0 0 ${hidden}px)` : "";
    };
    // スクロールの smooth はブラウザの設定で切られることがあるので、行き先へ移してから、中身を前のページの位置から滑らせる。
    // 隠す範囲は画面に対して固定なので、滑らせている間は外し、止まってから新しいページに合わせる
    let slides: Animation[] = [];
    const goToPage = (target: number, slide = false) => {
      const previous = index;
      index = Math.min(starts.length - 1, Math.max(0, target));
      const distance = starts[index] - offsetOf(body);
      slides.forEach((animation) => animation.cancel());
      slides = [];
      body.scrollTo({ left: -starts[index], behavior: "instant" });
      setPage({ index, count: starts.length });
      if (!slide || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        hideNextPage();
        return;
      }
      if (index === previous) {
        // 最初や最後のページからめくろうとしたときは、その向きに少しだけ動いて戻り、これ以上めくれないことを伝える
        if (target !== index) {
          const offset = Math.sign(target - index) * 24;
          const bounce = [...body.children].map((child) => child.animate(
            [{ transform: "none" }, { transform: `translateX(${offset}px)` }, { transform: "none" }],
            { duration: 250, easing: "ease-out" },
          ));
          slides = bounce;
          Promise.all(bounce.map((animation) => animation.finished)).then(() => {
            slides = [];
          }, () => {});
        }
        hideNextPage();
        return;
      }
      body.style.clipPath = "";
      const current = [...body.children].map((child) => child.animate(
        [{ transform: `translateX(${-distance}px)` }, { transform: "none" }],
        { duration: 300, easing: "ease-out" },
      ));
      slides = current;
      Promise.all(current.map((animation) => animation.finished)).then(() => {
        slides = [];
        hideNextPage();
      }, () => {});
    };
    const move = (direction: number) => {
      if (mode === "page") {
        goToPage(index + direction, true);
      } else {
        body.scrollBy({ left: -direction * body.clientWidth * 0.9, behavior: "smooth" });
      }
    };
    const jump = (toEnd: boolean) => {
      if (mode === "page") {
        goToPage(toEnd ? starts.length - 1 : 0, true);
      } else {
        body.scrollTo({ left: toEnd ? body.clientWidth - body.scrollWidth : 0, behavior: "smooth" });
      }
    };

    // ページめくり式では、トラックパッドが1回の操作で送る多くの wheel を、間が空くまで1回のめくりにまとめる
    let lastWheel = -Infinity;
    let turned = false;
    const onWheel = (event: WheelEvent) => {
      const vertical = Math.abs(event.deltaY) >= Math.abs(event.deltaX);
      if (mode === "scroll") {
        // 後ろのページは動かないので、縦の動きはすべて読み進める向きに変える
        if (vertical) {
          event.preventDefault();
          body.scrollLeft -= event.deltaY;
        }
        return;
      }
      event.preventDefault();
      if (event.timeStamp - lastWheel > 200) {
        turned = false;
      }
      lastWheel = event.timeStamp;
      const delta = vertical ? event.deltaY : -event.deltaX;
      if (!turned && delta !== 0) {
        turned = true;
        move(Math.sign(delta));
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      // Space はボタンを押す操作なので奪わない
      if (event.key === " " && (event.target as Element).closest("button")) {
        return;
      }
      const directions: Record<string, number> = {
        ArrowLeft: 1, ArrowDown: 1, PageDown: 1, " ": event.shiftKey ? -1 : 1,
        ArrowRight: -1, ArrowUp: -1, PageUp: -1,
      };
      if (event.key === "Home" || event.key === "End") {
        jump(event.key === "End");
      } else if (event.key in directions) {
        move(directions[event.key]);
      } else {
        return;
      }
      event.preventDefault();
    };
    // 本と同じく、左が次のページ
    const onClick = (event: MouseEvent) => {
      const interactive = (event.target as Element).closest("a, button, summary, audio, video, iframe");
      if (interactive || !document.getSelection()?.isCollapsed) {
        return;
      }
      const rect = body.getBoundingClientRect();
      if (event.clientX < rect.left + rect.width / 3) {
        move(1);
      } else if (event.clientX > rect.right - rect.width / 3) {
        move(-1);
      }
    };
    let touchStart: { x: number; y: number } | null = null;
    const onTouchStart = (event: TouchEvent) => {
      touchStart = event.touches.length === 1 ? { x: event.touches[0].clientX, y: event.touches[0].clientY } : null;
    };
    const onTouchEnd = (event: TouchEvent) => {
      const touch = event.changedTouches[0];
      if (!touchStart || !touch) {
        return;
      }
      const dx = touch.clientX - touchStart.x;
      const dy = touch.clientY - touchStart.y;
      touchStart = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        move(Math.sign(dx));
      }
    };
    // Tab でページの外のリンクに移ったときなどは、ページの境目からずれる
    const onScroll = () => {
      if (mode === "page") {
        if (slides.length > 0) {
          return;
        }
        index = pageIndexAt(starts, offsetOf(body));
        hideNextPage();
        setPage({ index, count: starts.length });
      } else {
        setProgress(progressOf(body));
      }
    };
    // 画像の読み込みや画面の回転で、行の位置が変わる
    const paginate = () => {
      starts = pageStarts(boxesOf(body), body.clientWidth);
      goToPage(pageIndexAt(starts, offsetOf(body)));
    };

    const resizeObserver = new ResizeObserver(paginate);
    if (mode === "page") {
      resizeObserver.observe(body);
      if (body.firstElementChild) {
        resizeObserver.observe(body.firstElementChild);
      }
      body.addEventListener("click", onClick);
      body.addEventListener("touchstart", onTouchStart, { passive: true });
      body.addEventListener("touchend", onTouchEnd, { passive: true });
    } else {
      setProgress(progressOf(body));
    }
    body.addEventListener("wheel", onWheel, { passive: false });
    body.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      slides.forEach((animation) => animation.cancel());
      body.style.clipPath = "";
      resizeObserver.disconnect();
      body.removeEventListener("click", onClick);
      body.removeEventListener("touchstart", onTouchStart);
      body.removeEventListener("touchend", onTouchEnd);
      body.removeEventListener("wheel", onWheel);
      body.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, mode]);

  return (
    <>
      <button ref={openButtonRef} type="button" className="btn btn-sm mt-5" onClick={() => reflectInUrl(true)}>
        縦書きで読む
      </button>
      <div
        role={open ? "dialog" : undefined}
        aria-modal={open || undefined}
        aria-label={open ? `${title}（縦書き）` : undefined}
        // ナビバー（z-50）より上に重ねる
        className={open ? "fixed inset-0 z-60 bg-base-100" : undefined}
      >
        {
          open && (
            <div className="flex h-12 items-center gap-3 border-b border-base-content/20 px-3">
              <p className="me-auto min-w-0 truncate text-sm font-bold">{title}</p>
              {toolbar}
              <div className="join shrink-0" role="group" aria-label="読み方">
                {
                  (["scroll", "page"] as const).map((value) => (
                    <button
                      key={value}
                      type="button"
                      className={`join-item btn btn-sm btn-square ${mode === value ? "btn-primary" : ""}`}
                      aria-label={MODE_LABELS[value]}
                      title={MODE_LABELS[value]}
                      aria-pressed={mode === value}
                      onClick={() => saveMode(value)}
                    >
                      {MODE_ICONS[value]}
                    </button>
                  ))
                }
              </div>
              {
                mode === "page"
                  ? <span className="shrink-0 text-xs tabular-nums" aria-label="ページ">{page.index + 1} / {page.count}</span>
                  : <span className="shrink-0 text-xs tabular-nums" aria-label="読んだ割合">{progress}%</span>
              }
              <button type="button" className="btn btn-ghost btn-sm btn-square shrink-0" aria-label="縦書きを閉じる" onClick={() => reflectInUrl(false)}>
                <MdClose size={20} />
              </button>
            </div>
          )
        }
        <div ref={bodyRef} tabIndex={open ? 0 : undefined} className={open ? `${bodyClass} ${modeClass[mode]}` : undefined}>
          {children}
          {open && end}
          {/* 最後のページも始まりを右端に合わせられるよう、1ページ分の空きを足す */}
          {open && mode === "page" && <div aria-hidden className="w-full" />}
        </div>
      </div>
    </>
  );
}
