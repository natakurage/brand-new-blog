import { describe, expect, test } from "vitest";
import { article, song } from "@/lib/model/fixtures";
import { createCalendar } from "./date";
import { lyricsMarkdown, rawTextOf, type RawTextContext } from "./rawText";

const ctx: RawTextContext = {
  author: "著者",
  origin: "https://example.com",
  calendar: createCalendar({ locale: "ja-JP", timeZone: "Asia/Tokyo" }),
  preview: false,
};

describe("rawTextOf", () => {
  test("記事の Markdown は、題・本文・区切り・クレジットの順", () => {
    const text = rawTextOf({ ...article("a"), content: "本文" }, "md", ctx);
    expect(text).toMatch(/^# 記事 a\n\n本文\n\n---\n\n- タイトル: 記事 a\n/);
  });

  test("歌詞のある曲は、本文の後に歌詞の節を置く", () => {
    const text = rawTextOf({ ...song("s"), content: "説明", lyrics: "1行目\n2行目" }, "md", ctx);
    expect(text).toMatch(/^# 曲 s\n\n説明\n\n## Lyrics\n\n1行目 {2}\n2行目\n\n---\n/);
  });

  test("歌詞のない曲には歌詞の節を置かない", () => {
    for (const format of ["md", "txt"] as const) {
      const text = rawTextOf({ ...song("s"), content: "説明" }, format, ctx);
      expect(text).not.toContain("Lyrics");
      expect(text).not.toContain("undefined");
    }
  });

  test("プレーンテキストは Markdown を除き、歌詞はそのまま", () => {
    const text = rawTextOf({ ...song("s"), content: "**説明**", lyrics: "1行目\n2行目" }, "txt", ctx);
    expect(text).toMatch(/^曲 s\n\n説明\n\nLyrics\n\n1行目\n2行目\n\n-{40}\n- タイトル: 曲 s\n/);
  });

  test("下書きモードでは題に印を付ける", () => {
    expect(rawTextOf({ ...article("a"), content: "" }, "md", { ...ctx, preview: true })).toMatch(/^# \(プレビュー\) 記事 a\n/);
  });
});

describe("lyricsMarkdown", () => {
  test("1行ごとの改行だけを強制改行にし、空行（段落の区切り）はそのまま", () => {
    expect(lyricsMarkdown("a\nb\n\nc")).toBe("a  \nb\n\nc");
  });
});
