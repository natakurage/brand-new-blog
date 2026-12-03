import type { ComponentProps } from "react";
import type { ExtraProps } from "react-markdown";
import Link from "./Link";

// markdown の中のリンクも Link を通すため、react-markdown の components.a に渡す。
// node は markdown の木なので DOM には渡さない。href のない a は印としての意味しかないので、中身だけ出す
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export default function MarkdownLink({ node, href, ...props }: ComponentProps<"a"> & ExtraProps) {
  return href === undefined ? <>{props.children}</> : <Link href={href} {...props} />;
}
