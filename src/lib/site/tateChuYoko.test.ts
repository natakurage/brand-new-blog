import { describe, expect, test } from "vitest";
import { rehypeTateChuYoko } from "./tateChuYoko";

type Node = { type: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: Node[] };

const text = (value: string): Node => ({ type: "text", value });
const element = (tagName: string, children: Node[], properties: Record<string, unknown> = {}): Node => ({ type: "element", tagName, properties, children });

// 包まれた並びを [] で囲んだ文字列にして比べる
const flatten = (nodes: Node[]): string => nodes.map((node) => {
  if (node.type === "text") {
    return node.value;
  }
  const inner = flatten(node.children ?? []);
  return node.tagName === "span" && (node.properties?.className as string[] | undefined)?.includes("tcy") ? `[${inner}]` : inner;
}).join("");

const run = (children: Node[]): string => {
  const tree = { children } as Parameters<ReturnType<typeof rehypeTateChuYoko>>[0];
  rehypeTateChuYoko()(tree);
  return flatten(tree.children as Node[]);
};

describe("rehypeTateChuYoko", () => {
  test("1〜2桁の数字と、感嘆符・疑問符の2文字の組を包む", () => {
    expect(run([element("p", [text("第1章、11月の夜!?")])])).toBe("第[1]章、[11]月の夜[!?]");
  });

  test("3桁以上の数字は包まない", () => {
    expect(run([element("p", [text("2026年と100人")])])).toBe("2026年と100人");
  });

  test("コード・数式・リンクの中は包まない", () => {
    expect(run([
      element("p", [element("code", [text("x = 12")])]),
      element("span", [text("12")], { className: ["math-inline"] }),
      element("a", [text("第2話")], { href: "/a" }),
    ])).toBe("x = 1212第2話");
  });
});
