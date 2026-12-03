import Link from "@/components/Link";
import Markdown from "react-markdown";
import rehypeKatex from "rehype-katex";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import remarkFlexibleToc, { TocItem } from "remark-flexible-toc";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { dracula } from "react-syntax-highlighter/dist/esm/styles/prism";
import { ElementType, isValidElement, ReactElement, ComponentProps, Children } from "react";
import Image from "next/image";
import { isElement } from "hast-util-is-element";
import LinkProcessor from "./LinkProcessor";
import MarkdownLink from "./MarkdownLink";
import { repositories } from "@/lib/data/repositories";
import "katex/dist/katex.min.css";
import CopyCodeButton from "./CopyCodeButton";
import { contentImageSizes } from "@/lib/site/imageSizes";
import { rehypeTateChuYoko } from "@/lib/site/tateChuYoko";

const TOC_STRING = "_toc";

// 既定は英語（"Footnotes"・"Back to reference 1"）。脚注の見出しは見えず、読み上げだけに使われる
const footnoteLabels = {
  footnoteLabel: "脚注",
  footnoteBackLabel: (referenceIndex: number, rereferenceIndex: number) =>
    `参照 ${referenceIndex + 1}${rereferenceIndex > 1 ? `-${rereferenceIndex}` : ""} に戻る`,
};

function isElementOfType<T extends ElementType>(node: React.ReactNode, tagName: T): node is ReactElement<ComponentProps<T>, T> {
  return isValidElement(node) && node.type === tagName;
}

// verticalReadable なら、縦書きのための印（縦中横）を付ける
export default function ArticleBody({ id, content, className = "", verticalReadable = false }: {
  id?: string;
  content: string;
  className?: string;
  verticalReadable?: boolean;
}) {
  const tocResult: TocItem[] = [];
  const body = (
      <Markdown
        remarkPlugins={[remarkGfm, remarkMath, [remarkFlexibleToc, { tocRef: tocResult }]]}
        rehypePlugins={verticalReadable ? [rehypeSlug, rehypeTateChuYoko, rehypeKatex] : [rehypeSlug, rehypeKatex]}
        remarkRehypeOptions={footnoteLabels}
        components={{
          a: MarkdownLink,
          img: ({ src, alt, title }) => {
            if (typeof src !== "string") {
              return <span>Invalid image</span>;
            }
            return (
              <figure>
                <BodyImage key={src} src={src} alt={alt ?? ""} />
                {
                  title && <figcaption className="italic text-center">{title}</figcaption>
                }
              </figure>
            );
          },
          p: ({ node, children, ...props }) => {
            const child = node?.children[0];
            if (node?.children.length === 1 && isElement(child, "a")) {
              const href = child.properties?.href?.toString();
              let content = null;
              if (child.children.length === 0) {
                content = href;
              } else {
                const _child = child.children[0];
                if (_child.type === "text") {
                  content = _child.value;
                }
              }
              if (href != null) {
                return <LinkProcessor href={href}>{content}</LinkProcessor>;
              }
              return <>{content}</>;
            }
            const childrenContainsImg = node?.children.some((child => isElement(child, "img")));
            // 画像は <figure> で描くが、<figure> は <p> の中に置けない
            if (childrenContainsImg) {
              return <>{children}</>;
            };
            return <p {...props}>{children}</p>;
          },
          // 横にはみ出すことがあるので、キーボードでもスクロールできるようにする
          span: ({ node, ...props }) => {
            const classNames = node?.properties.className;
            return Array.isArray(classNames) && classNames.includes("katex-display") ? <span {...props} tabIndex={0} /> : <span {...props} />;
          },
          pre: ({ children }) => {
            if (children == null) return null;
            if (!isElementOfType(children, "code")) {
              return <pre tabIndex={0}>{children}</pre>;
            }
            const className = children.props.className;
            const codeContent = String(children.props.children).replace(/\n+$/, "");
            const language = className?.replace("language-", "");
            return (
              <div className="relative">
                <div className="absolute badge badge-neutral -top-3">{language}</div>
                <div className="absolute right-1 top-3">
                  <CopyCodeButton
                    code={codeContent}
                    className="btn btn-ghost btn-sm opacity-50"
                  />
                </div>
                <SyntaxHighlighter language={language} style={dracula} tabIndex={0}>
                  {codeContent}
                </SyntaxHighlighter>
              </div>
            );
          },
          blockquote: ({ children }) => {
            const childrenArray = Children.toArray(children);
            const content: React.ReactNode[] = [];
            let source = null;
            childrenArray.forEach((child) => {
              if (isValidElement<{ children?: React.ReactNode }>(child)) {
                const text = child.props?.children;
                if (typeof text === "string" && text.trim().startsWith("--")) {
                  source = text.replace(/^--/, "").trim();
                } else {
                  content.push(child);
                }
              }
            });
            return (
              <figure>
                <blockquote>
                  {content}
                </blockquote>
                {
                  source && <figcaption className="italic text-right">
                    {source}
                  </figcaption>
                }
              </figure>
            );
          },
          h2: ({ node, children, ...props }) => {
            const text = node?.children.length === 1 && node.children[0].type === "text" ? node.children[0].value : null;
            if (tocResult.length > 0 && text?.trim() === TOC_STRING) {
              return (
                <details className="collapse collapse-arrow bg-base-200">
                  <summary className="collapse-title text-xl font-medium">目次</summary>
                  <ul className="collapse-content list-none list-inside">
                    {tocResult.map((item, index) => (
                      <li key={index} className={`toc-item toc-depth-${item.depth}`}>
                        <Link href={item.href}>{item.value}</Link>
                      </li>
                    ))}
                  </ul>
                </details>
              );
            } else {
              return <h2 {...props}>{children}</h2>;
            }
          }
        }}
      >
        {content}
      </Markdown>
  );
  // 見出しへ飛んだとき、上に固定したナビバー（h-16）に隠れないようにする
  return <div id={id} className={`prose max-w-none wrap-break-word prose-headings:scroll-mt-20 ${className}`}>{body}</div>;
}
async function BodyImage({ src, alt }: { src: string; alt: string }) {
  const asset = await repositories.images.assetOf(src);
  if (!asset) {
    // 寸法の分からない画像は next/image で扱えない（外部の画像は remotePatterns にもない）ので、そのまま元の大きさで出す
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} className="mx-auto" />;
  }
  return <Image src={asset.url} alt={alt} width={asset.width} height={asset.height} sizes={contentImageSizes} className="mx-auto" />;
}
