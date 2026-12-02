"use client";

import { useEffect, useRef, useState } from "react";
import { MdClose } from "react-icons/md";

// vertical-rl では右端が始まりで、読み進めるほど scrollLeft が負に大きくなる
const progressOf = (element: HTMLElement): number => {
  const range = element.scrollWidth - element.clientWidth;
  return range > 0 ? Math.min(100, Math.max(0, Math.round((-element.scrollLeft / range) * 100))) : 100;
};

// Tailwind v4 の inset-x・px は inline の向き（縦書きでは上下）に効くので、位置と内側の余白は物理的な向きで書く。
// typography の余白は上下（物理的な向き）に付いているので、my-*（margin-block）で行を並べる向きの余白に置き換える
const verticalBodyClass = [
  "fixed left-0 right-0 top-12 bottom-0 [writing-mode:vertical-rl] overflow-x-auto overflow-y-hidden overscroll-contain",
  "[padding:2rem_max(1.5rem,4vw)] font-mincho",
  "[&>.prose]:m-0 [&>.prose]:max-h-[40em] [&>.prose]:text-lg [&>.prose]:leading-[1.9]",
  "[&_:is(p,ul,ol,blockquote,figure,pre,table)]:my-5 [&_:is(h2,h3,h4)]:[margin-block:2em_1em] [&_hr]:my-12",
  "[&_img]:max-h-full [&_img]:w-auto [&_.tcy]:[text-combine-upright:all]",
].join(" ");

// 本文はサーバーで描いたものを受け取る。開いている間だけ、同じ本文を全画面の縦書きにする
export default function VerticalViewer({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [progress, setProgress] = useState(0);
  const bodyRef = useRef<HTMLDivElement>(null);
  const openButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const body = bodyRef.current;
    if (!open || !body) {
      return;
    }
    const root = document.documentElement;
    const openButton = openButtonRef.current;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";
    body.scrollLeft = 0;
    body.focus({ preventScroll: true });
    setProgress(progressOf(body));

    // 後ろのページは動かないので、ホイールの縦の動きはすべて読み進める向きに変える
    const onWheel = (event: WheelEvent) => {
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) {
        return;
      }
      event.preventDefault();
      body.scrollLeft -= event.deltaY;
    };
    const onKeyDown = (event: KeyboardEvent) => {
      const page = body.clientWidth * 0.9;
      const moves: Record<string, number> = {
        ArrowLeft: page, ArrowDown: page, PageDown: page, " ": event.shiftKey ? -page : page,
        ArrowRight: -page, ArrowUp: -page, PageUp: -page,
      };
      if (event.key === "Escape") {
        setOpen(false);
      } else if (event.key === "Home" || event.key === "End") {
        body.scrollTo({ left: event.key === "Home" ? 0 : body.clientWidth - body.scrollWidth, behavior: "smooth" });
      } else if (event.key in moves) {
        body.scrollBy({ left: -moves[event.key], behavior: "smooth" });
      } else {
        return;
      }
      event.preventDefault();
    };
    const onScroll = () => setProgress(progressOf(body));

    body.addEventListener("wheel", onWheel, { passive: false });
    body.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("keydown", onKeyDown);
    return () => {
      root.style.overflow = previousOverflow;
      body.removeEventListener("wheel", onWheel);
      body.removeEventListener("scroll", onScroll);
      document.removeEventListener("keydown", onKeyDown);
      openButton?.focus({ preventScroll: true });
    };
  }, [open]);

  return (
    <>
      <button ref={openButtonRef} type="button" className="btn btn-sm" onClick={() => setOpen(true)}>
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
            <div className="flex h-12 items-center gap-3 border-b border-base-300 px-3">
              <p className="truncate text-sm font-bold">{title}</p>
              <span className="ms-auto text-xs tabular-nums" aria-label="読んだ割合">{progress}%</span>
              <button type="button" className="btn btn-ghost btn-sm btn-square" aria-label="縦書きを閉じる" onClick={() => setOpen(false)}>
                <MdClose size={20} />
              </button>
            </div>
          )
        }
        <div ref={bodyRef} tabIndex={open ? 0 : undefined} className={open ? verticalBodyClass : undefined}>
          {children}
        </div>
      </div>
    </>
  );
}
