import { describe, expect, test } from "vitest";
import { describe as describeItem, digestOf, truncate } from "./excerpt";
import { article, postList } from "./fixtures";

describe("digestOf", () => {
  test("Markdown の記法を除いて数える", () => {
    expect(digestOf("**太字**と[リンク](https://example.com)")).toMatchObject({ excerpt: "太字とリンク", length: 6 });
  });

  test("結合文字や絵文字の連なりは1文字と数える", () => {
    expect(digestOf("が👨‍👩‍👧").length).toBe(2);
  });

  test("100文字までは切り詰めず、超えたときだけ … を付ける", () => {
    expect(digestOf("あ".repeat(100)).excerpt).toBe("あ".repeat(100));
    expect(digestOf("あ".repeat(101)).excerpt).toBe(`${"あ".repeat(100)}…`);
  });

  test("切り詰めても文字の途中で切らない", () => {
    expect(digestOf(`${"あ".repeat(99)}👨‍👩‍👧い`).excerpt).toBe(`${"あ".repeat(99)}👨‍👩‍👧…`);
  });

  test("読了時間は1分あたり500文字で切り上げる", () => {
    expect(digestOf("").readingMinutes).toBe(0);
    expect(digestOf("あ".repeat(500)).readingMinutes).toBe(1);
    expect(digestOf("あ".repeat(501)).readingMinutes).toBe(2);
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
