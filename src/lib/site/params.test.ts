import { describe, expect, test, vi } from "vitest";
import { PageParams, parseParams, parseSearchParams, parseSearchConditions, SlugPageParams } from "./params";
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

describe("parseSearchConditions", () => {
  test("クエリがなければ、条件なしの1ページ目", () => {
    expect(parseSearchConditions({})).toEqual({
      conditions: { text: "", kinds: [], tags: [], since: null, until: null, sort: "newest" },
      page: 1,
    });
  });

  test("検索語は前後の空白を除く", () => {
    expect(parseSearchConditions({ q: "  夢 " }).conditions.text).toBe("夢");
  });

  test("種類は1つでも繰り返しでも配列にし、重複を除いて決まった順に並べる", () => {
    expect(parseSearchConditions({ kind: "song" }).conditions.kinds).toEqual(["song"]);
    expect(parseSearchConditions({ kind: ["album", "article", "album"] }).conditions.kinds).toEqual(["article", "album"]);
  });

  test("タグは1つでも繰り返しでも配列にし、重複を除いて slug の順に並べる", () => {
    expect(parseSearchConditions({ tag: "x" }).conditions.tags).toEqual(["x"]);
    expect(parseSearchConditions({ tag: ["b", "a", "b"] }).conditions.tags).toEqual(["a", "b"]);
  });

  test("空のタグは notFound", () => {
    expect(() => parseSearchConditions({ tag: "" })).toThrow("notFound");
  });

  test("知らない種類や、種類としてのタグは notFound", () => {
    expect(() => parseSearchConditions({ kind: "unknown" })).toThrow("notFound");
    expect(() => parseSearchConditions({ kind: "tag" })).toThrow("notFound");
  });

  test("日付は形だけを見て、空は指定なし", () => {
    expect(parseSearchConditions({ since: "2025-01-01", until: "" }).conditions).toMatchObject({ since: "2025-01-01", until: null });
    for (const since of ["2025-1-1", "2025/01/01", "x"]) {
      expect(() => parseSearchConditions({ since }), since).toThrow("notFound");
    }
  });

  test("並び順の既定は、検索語があれば関連度、なければ新しい順", () => {
    expect(parseSearchConditions({ q: "a" }).conditions.sort).toBe("relevance");
    expect(parseSearchConditions({ q: "a", sort: "" }).conditions.sort).toBe("relevance");
    expect(parseSearchConditions({}).conditions.sort).toBe("newest");
    expect(parseSearchConditions({ q: "a", sort: "oldest" }).conditions.sort).toBe("oldest");
  });

  test("検索語のない関連度の順は新しい順、知らない並び順は notFound", () => {
    expect(parseSearchConditions({ sort: "relevance" }).conditions.sort).toBe("newest");
    expect(() => parseSearchConditions({ sort: "random" })).toThrow("notFound");
  });
});
