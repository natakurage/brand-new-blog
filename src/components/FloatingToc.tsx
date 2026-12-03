"use client";

import Link from "@/components/Link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

type Heading = { id: string; text: string; depth: number };

const NO_HEADINGS: Heading[] = [];
const headingsCache = new WeakMap<Element, Heading[]>();

// 数式は読み上げ用の MathML と見た目用の HTML を両方持ち、脚注の参照は番号を持つ
const titleOf = (heading: Element): string => {
  const copy = heading.cloneNode(true) as Element;
  copy.querySelectorAll(".katex-mathml, [data-footnote-ref]").forEach((node) => node.remove());
  return copy.textContent?.trim() ?? "";
};

// 脚注の見出しは remark-gfm が足すもので、本文の見出しではない
const headingsIn = (body: Element): Heading[] =>
  [...body.querySelectorAll(":is(h2, h3, h4)[id]")]
    .filter((heading) => !heading.closest("[data-footnotes]"))
    .map((heading) => ({ id: heading.id, text: titleOf(heading), depth: Number(heading.tagName[1]) }));

// 本文は描いたあと変わらない。記事を移ると本文の要素が替わる
const readHeadings = (bodyId: string): Heading[] => {
  const body = document.getElementById(bodyId);
  if (!body) {
    return NO_HEADINGS;
  }
  const cached = headingsCache.get(body);
  if (cached) {
    return cached;
  }
  const headings = headingsIn(body);
  headingsCache.set(body, headings);
  return headings;
};

const subscribeNothing = () => () => {};

const INDENT: Record<number, string> = { 2: "ps-3", 3: "ps-6", 4: "ps-9" };

// 置く場所の要素を position: relative にしておく
export default function FloatingToc({ bodyId }: { bodyId: string }) {
  const headings = useSyncExternalStore(subscribeNothing, () => readHeadings(bodyId), () => NO_HEADINGS);
  const [activeId, setActiveId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (headings.length === 0) {
      return;
    }
    const elements = headings.map(({ id }) => document.getElementById(id)).filter((element) => element !== null);
    let frame = 0;
    // 見出しの scroll-margin-top（ナビバーに隠れない位置）まで来たら、その節を読んでいるとみなす
    const update = () => {
      frame = 0;
      const passed = elements.filter((element) => element.getBoundingClientRect().top <= parseFloat(getComputedStyle(element).scrollMarginTop) + 1);
      setActiveId(passed.at(-1)?.id ?? null);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [headings]);

  useEffect(() => {
    const nav = navRef.current;
    const link = activeId ? nav?.querySelector<HTMLElement>(`[data-heading="${CSS.escape(activeId)}"]`) : null;
    if (!nav || !link) {
      return;
    }
    if (link.offsetTop < nav.scrollTop) {
      nav.scrollTop = link.offsetTop;
    } else if (link.offsetTop + link.offsetHeight > nav.scrollTop + nav.clientHeight) {
      nav.scrollTop = link.offsetTop + link.offsetHeight - nav.clientHeight;
    }
  }, [activeId]);

  if (headings.length === 0) {
    return null;
  }
  return (
    <div className="absolute top-0 bottom-0 left-full ms-8 hidden w-56 xl:block">
      <nav ref={navRef} aria-label="目次" className="sticky top-20 max-h-[calc(100vh-7rem)] overflow-y-auto text-sm">
        <p className="mb-2 font-bold">目次</p>
        <ul className="border-s border-base-content/20">
          {
            headings.map(({ id, text, depth }) => (
              <li key={id}>
                <Link
                  href={`#${id}`}
                  data-heading={id}
                  aria-current={id === activeId ? "location" : undefined}
                  className={`-ms-px block border-s-2 py-1 pe-2 ${INDENT[depth]} ${
                    id === activeId
                      ? "border-primary font-bold text-primary-text"
                      : `border-transparent hover:text-primary-text ${depth > 2 ? "text-base-content/70" : ""}`
                  }`}
                >
                  {text}
                </Link>
              </li>
            ))
          }
        </ul>
      </nav>
    </div>
  );
}
