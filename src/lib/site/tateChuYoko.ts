import type { ExtraProps } from "react-markdown";

type HastElement = NonNullable<ExtraProps["node"]>;
type HastChild = HastElement["children"][number];

export const tateChuYokoClass = "tcy";

// 縦書きで1文字分に横並びで立てる並び。前後に数字のない1〜2桁の数字と、感嘆符・疑問符の2文字の組
const pattern = /(?<![0-9])[0-9]{1,2}(?![0-9])|[!?]{2}/g;

// コード・数式は文字を変えない。リンクは、リンクだけの段落をカードにするときに中身が1つのテキストであることを前提にしている
const isSkipped = ({ tagName, properties }: HastElement): boolean =>
  ["a", "code", "pre", "kbd", "samp"].includes(tagName)
  || [properties.className].flat().some((name) => typeof name === "string" && name.startsWith("math"));

const split = (value: string): HastChild[] => {
  const children: HastChild[] = [];
  let last = 0;
  for (const match of value.matchAll(pattern)) {
    if (match.index > last) {
      children.push({ type: "text", value: value.slice(last, match.index) });
    }
    children.push({ type: "element", tagName: "span", properties: { className: [tateChuYokoClass] }, children: [{ type: "text", value: match[0] }] });
    last = match.index + match[0].length;
  }
  if (last < value.length) {
    children.push({ type: "text", value: value.slice(last) });
  }
  return children;
};

const transform = (parent: { children: HastChild[] }): void => {
  parent.children = parent.children.flatMap((child) => {
    if (child.type === "text") {
      return split(child.value);
    }
    if (child.type === "element" && !isSkipped(child)) {
      transform(child);
    }
    return [child];
  });
};

// 縦中横にする並びを <span class="tcy"> で包む rehype のプラグイン。立てるかどうかは CSS が決める
export const rehypeTateChuYoko = () => (tree: { children: HastChild[] }) => {
  transform(tree);
};
