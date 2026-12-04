import { describe, expect, test } from "vitest";
import { describe as describeItem, digestOf, digestSourceLength, digestSourceOf, truncate } from "./excerpt";
import { article, postList } from "./fixtures";

const digest = (markdown: string) => digestOf(digestSourceOf(markdown));

describe("digestSourceOf", () => {
  test("先頭と長さをコードポイントで数え、サロゲートペアの途中で切らない", () => {
    const source = digestSourceOf(`${"あ".repeat(digestSourceLength - 1)}😀い`);
    expect(source.head).toBe(`${"あ".repeat(digestSourceLength - 1)}😀`);
    expect(source.length).toBe(digestSourceLength + 1);
  });
});

describe("digestOf", () => {
  test("抜粋は記法を除き、文字数は原文のまま数える", () => {
    const markdown = "**太字**と[リンク](https://example.com)";
    expect(digest(markdown)).toMatchObject({ excerpt: "太字とリンク", length: [...markdown].length });
  });

  test("文字数は結合文字や絵文字の連なりもコードポイントごとに数える", () => {
    expect(digest("é👨‍👩‍👧").length).toBe(7);
  });

  test("100文字までは切り詰めず、超えたときだけ … を付ける", () => {
    expect(digest("あ".repeat(100)).excerpt).toBe("あ".repeat(100));
    expect(digest("あ".repeat(101)).excerpt).toBe(`${"あ".repeat(100)}…`);
  });

  test("抜粋が100文字に届かなくても、原文が先頭より長ければ … を付ける", () => {
    expect(digest("[a](https://example.com/)".repeat(30)).excerpt).toBe(`${"a".repeat(12)}…`);
  });

  test("先頭がコードブロックの途中で終わっても、記法の記号を残さない", () => {
    expect(digest(`\`\`\`js\n${"x".repeat(digestSourceLength)}\n\`\`\``).excerpt).not.toContain("`");
  });

  test("切り詰めても文字の途中で切らない", () => {
    expect(digest(`${"あ".repeat(99)}👨‍👩‍👧い`).excerpt).toBe(`${"あ".repeat(99)}👨‍👩‍👧…`);
  });

  test("読了時間は1分あたり500文字で切り上げる", () => {
    expect(digest("").readingMinutes).toBe(0);
    expect(digest("あ".repeat(500)).readingMinutes).toBe(1);
    expect(digest("あ".repeat(501)).readingMinutes).toBe(2);
  });
});

describe("truncate", () => {
  test("指定した文字数を超えたときだけ切り詰めて … を付ける", () => {
    expect(truncate("あいう", 3)).toBe("あいう");
    expect(truncate("あいうえ", 3)).toBe("あいう…");
  });

  test("結合文字や絵文字の連なりの途中で切らない", () => {
    expect(truncate("あ👨‍👩‍👧い", 2)).toBe("あ👨‍👩‍👧…");
  });
});

describe("describe", () => {
  test("説明文がなければ、記事・曲は抜粋を、リスト・アルバムは空文字を使う", () => {
    expect(describeItem({ ...article("a"), description: "説明", excerpt: "抜粋" })).toBe("説明");
    expect(describeItem({ ...article("a"), description: "", excerpt: "抜粋" })).toBe("抜粋");
    expect(describeItem(postList("l", []))).toBe("");
  });

  test("リスト・アルバムの説明は、Markdown を除いた抜粋にする", () => {
    expect(describeItem({ ...postList("l", []), description: "[リンク](https://example.com)" })).toBe("リンク");
    expect(describeItem({ ...postList("l", []), description: "あ".repeat(101) })).toBe(`${"あ".repeat(100)}…`);
  });
});
