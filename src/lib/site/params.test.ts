import { describe, expect, test, vi } from "vitest";
import { PageParams, parseParams, parseSearchParams, parseSearchQuery, SlugPageParams } from "./params";
import * as v from "valibot";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("notFound");
  },
}));

describe("parseParams", () => {
  test("ページ番号は正の整数の表記だけを数にする", () => {
    expect(parseParams(PageParams, { page: "1" })).toEqual({ page: 1 });
    expect(parseParams(PageParams, { page: "12" })).toEqual({ page: 12 });
    for (const page of ["0", "01", "-1", "1.5", "1e2", " 1", "a", ""]) {
      expect(() => parseParams(PageParams, { page }), page).toThrow("notFound");
    }
  });

  test("空の slug は notFound", () => {
    expect(parseParams(SlugPageParams, { slug: "a", page: "2" })).toEqual({ slug: "a", page: 2 });
    expect(() => parseParams(SlugPageParams, { slug: "", page: "1" })).toThrow("notFound");
  });
});

describe("parseSearchParams", () => {
  test("スキーマにないクエリは無視する", () => {
    const Query = v.object({ q: v.optional(v.string()) });
    const query = { q: "x", utm_source: "y" };
    expect(parseSearchParams(Query, query)).toEqual({ q: "x" });
  });
});

describe("parseSearchQuery", () => {
  test("クエリがなければ、条件なしの1ページ目", () => {
    expect(parseSearchQuery({})).toEqual({ query: { text: "", kinds: [], tags: [] }, page: 1 });
  });

  test("検索語は前後の空白を除く", () => {
    expect(parseSearchQuery({ q: "  夢 " }).query.text).toBe("夢");
  });

  test("種類は1つでも繰り返しでも配列にし、重複を除いて決まった順に並べる", () => {
    expect(parseSearchQuery({ kind: "song" }).query.kinds).toEqual(["song"]);
    expect(parseSearchQuery({ kind: ["album", "article", "album"] }).query.kinds).toEqual(["article", "album"]);
  });

  test("タグは1つでも繰り返しでも配列にし、重複を除いて slug の順に並べる", () => {
    expect(parseSearchQuery({ tag: "x" }).query.tags).toEqual(["x"]);
    expect(parseSearchQuery({ tag: ["b", "a", "b"] }).query.tags).toEqual(["a", "b"]);
  });

  test("空のタグは notFound", () => {
    expect(() => parseSearchQuery({ tag: "" })).toThrow("notFound");
  });

  test("知らない種類や、種類としてのタグは notFound", () => {
    expect(() => parseSearchQuery({ kind: "unknown" })).toThrow("notFound");
    expect(() => parseSearchQuery({ kind: "tag" })).toThrow("notFound");
  });
});
