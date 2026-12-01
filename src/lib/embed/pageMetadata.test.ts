import { describe, expect, test } from "vitest";
import { pageMetadataOf } from "./pageMetadata";

const url = "https://example.com/page";
// 「日本語」の Shift_JIS のバイト列
const nihongoSjis = [0x93, 0xfa, 0x96, 0x7b, 0x8c, 0xea];
const html = (head: string) => Buffer.from(`<html><head>${head}</head></html>`);
const sjisHtml = (meta: string) => Buffer.concat([
  Buffer.from(`<html><head>${meta}<title>`),
  Buffer.from(nihongoSjis),
  Buffer.from("</title></head></html>"),
]);

describe("pageMetadataOf", () => {
  test("HTTP の charset で Shift_JIS のページを読む", () => {
    expect(pageMetadataOf(sjisHtml(""), "text/html; charset=Shift_JIS", url).metadata.title).toBe("日本語");
  });

  test("<meta charset> で Shift_JIS のページを読む", () => {
    expect(pageMetadataOf(sjisHtml(`<meta charset="Shift_JIS">`), "text/html", url).metadata.title).toBe("日本語");
  });

  test("og:title・og:description を優先し、なければ title・description を使う", () => {
    const og = pageMetadataOf(html(`<title>T</title><meta name="description" content="D">
      <meta property="og:title" content="OT"><meta property="og:description" content="OD">`), "text/html", url);
    expect(og.metadata).toMatchObject({ title: "OT", description: "OD" });
    const plain = pageMetadataOf(html(`<title>T</title><meta name="description" content="D">`), "text/html", url);
    expect(plain.metadata).toMatchObject({ title: "T", description: "D" });
  });

  test("色の形をしていない theme-color は使わない", () => {
    const page = pageMetadataOf(html(`<meta name="theme-color" content="red;background:url(x)">`), "text/html", url);
    expect(page.metadata.themeColor).toBeUndefined();
  });
});
