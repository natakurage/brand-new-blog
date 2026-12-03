import type { ComponentProps } from "react";
import type { ExtraProps } from "react-markdown";
import { FaExternalLinkAlt } from "react-icons/fa";
import { ORIGIN } from "@/lib/config";
import { isExternalHref } from "@/lib/site/href";
import Link from "@/components/Link";

// markdown の中のリンクも Link を通すため、react-markdown の components.a に渡す。
// node は markdown の木なので DOM には渡さない。href のない a は印としての意味しかないので、中身だけ出す。
// 文の中では外へ出るリンクか見分けにくいので、外部リンクには印をつける（新しいタブで開くことは Link が読み上げに伝える）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function MarkdownLink({ node, href, children, ...props }: ComponentProps<"a"> & ExtraProps) {
  if (href === undefined) {
    return <>{children}</>;
  }
  if (!isExternalHref(href, ORIGIN)) {
    return <Link href={href} {...props}>{children}</Link>;
  }
  const icon = <FaExternalLinkAlt aria-hidden className="inline size-[0.7em] ms-[0.2em] align-baseline" />;
  if (typeof children !== "string") {
    return <Link href={href} {...props}>{children}{icon}</Link>;
  }
  // 印の前で改行されて印だけが次の行に残らないよう、最後の1文字とつなげる。単語ごとにすると長い URL が折り返せなくなる
  const graphemes = [...new Intl.Segmenter().segment(children)].map((s) => s.segment);
  const last = graphemes.pop() ?? "";
  return (
    <Link href={href} {...props}>
      {graphemes.join("")}
      <span className="whitespace-nowrap">{last}{icon}</span>
    </Link>
  );
}
