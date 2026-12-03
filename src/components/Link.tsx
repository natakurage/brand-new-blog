import NextLink from "next/link";
import type { ComponentProps } from "react";
import { ORIGIN } from "@/lib/config";
import { isExternalHref, sitePagePathOf } from "@/lib/site/href";

const newTabNotice = "（新しいタブで開く）";

// リンクはすべてこれを使い、サイト内のページかどうかの判断をここだけで行う。
// ページなら、ルート共通の枠だけでなく中身まで先読みする（ページの中身は URL で決まり、作り置きかキャッシュから作るので、サーバーはほとんど動かない）。
// ページでない場所（RSS・本文の形式など）を next/link に渡すと、ページとして先読みしてしまう
export default function Link({ href, ...props }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  const path = sitePagePathOf(href, ORIGIN);
  if (path !== null) {
    return <NextLink href={path} {...announceNewTab(props)} prefetch />;
  }
  const newTab = isExternalHref(href, ORIGIN) ? { target: "_blank", rel: "noopener noreferrer" } : {};
  return <a href={href} {...announceNewTab({ ...newTab, ...props })} />;
}

// 新しいタブで開くことは見た目では分からないので、読み上げに伝える。名前が aria-label で決まるリンクは、そちらに足す
function announceNewTab<P extends Omit<ComponentProps<"a">, "href">>(props: P): P {
  if (props.target !== "_blank") {
    return props;
  }
  const label = props["aria-label"];
  if (label !== undefined) {
    return { ...props, "aria-label": label + newTabNotice };
  }
  return { ...props, children: <>{props.children}<span className="sr-only">{newTabNotice}</span></> };
}
