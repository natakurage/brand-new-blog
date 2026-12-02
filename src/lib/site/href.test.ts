import type { SearchConditions } from "./search";
import { describe, expect, test } from "vitest";
import {
  absoluteUrlOf,
  addressOf,
  hasRawFormats,
  hrefIn,
  hrefOf,
  isExternalHref,
  pageHref,
  rawFormats,
  rawHref,
  rssPath,
  searchHref,
  sitePagePathOf,
  sitePathOf,
  verticalHref,
} from "./href";
import { itemKinds, kinds, type Addressable } from "@/lib/model/types";

describe("hrefOf", () => {
  test("種類ごとの区切りの下に slug を置く", () => {
    expect(hrefOf({ kind: "article", slug: "a" })).toBe("/articles/a");
    expect(hrefOf({ kind: "postList", slug: "l" })).toBe("/lists/l");
  });
});

describe("absoluteUrlOf", () => {
  test("origin の末尾のスラッシュの有無によらない", () => {
    expect(absoluteUrlOf({ kind: "song", slug: "s" }, "https://example.com/")).toBe("https://example.com/songs/s");
    expect(absoluteUrlOf({ kind: "song", slug: "s" }, "https://example.com")).toBe("https://example.com/songs/s");
  });
});

describe("pageHref", () => {
  test("1ページ目は一覧そのものの URL", () => {
    expect(pageHref("/articles", 1)).toBe("/articles");
    expect(pageHref("/articles", 2)).toBe("/articles/page/2");
  });
});

describe("hrefIn", () => {
  test("リストの slug をクエリとしてエンコードする", () => {
    expect(hrefIn({ kind: "article", slug: "a" }, { kind: "postList", slug: "日本 語&x" }))
      .toBe("/articles/a?list=%E6%97%A5%E6%9C%AC+%E8%AA%9E%26x");
  });
});

describe("verticalHref", () => {
  test("ほかのクエリを残して加える", () => {
    expect(verticalHref("/articles/a")).toBe("/articles/a?vertical=");
    expect(verticalHref("/articles/a?list=l")).toBe("/articles/a?list=l&vertical=");
    expect(verticalHref("/articles/a?vertical=&list=l")).toBe("/articles/a?vertical=&list=l");
  });
});

describe("searchHref", () => {
  const conditions = (overrides: Partial<SearchConditions>): SearchConditions => ({
    text: "", kinds: [], tags: [], since: null, until: null, sort: "newest", ...overrides,
  });

  test("検索語をクエリとしてエンコードし、1ページ目は page を付けない", () => {
    expect(searchHref(conditions({ text: "C# & C++", sort: "relevance" }), 1)).toBe("/search?q=C%23+%26+C%2B%2B");
    expect(searchHref(conditions({ text: "a", sort: "relevance" }), 2)).toBe("/search?q=a&page=2");
  });

  test("種類は選んだ順によらず決まった順に並べ、空の検索語は付けない", () => {
    expect(searchHref(conditions({ kinds: ["album", "article"] }), 1)).toBe("/search?kind=article&kind=album");
  });

  test("タグは重複を除いて slug の順に並べ、種類の後に付ける", () => {
    expect(searchHref(conditions({ kinds: ["song"], tags: ["b", "a", "b"] }), 1)).toBe("/search?kind=song&tag=a&tag=b");
  });

  test("期間の日付を付ける", () => {
    expect(searchHref(conditions({ since: "2025-01-01", until: "2025-12-31" }), 1)).toBe("/search?since=2025-01-01&until=2025-12-31");
  });

  test("並び順は、検索語に応じた既定の順と違うときだけ付ける", () => {
    expect(searchHref(conditions({ text: "a", sort: "newest" }), 1)).toBe("/search?q=a&sort=newest");
    expect(searchHref(conditions({ sort: "oldest" }), 1)).toBe("/search?sort=oldest");
  });

  test("条件がなければ検索のパスだけ", () => {
    expect(searchHref(conditions({}), 1)).toBe("/search");
  });
});

describe("rawHref", () => {
  test("本文の形式の URL を持つのは記事と曲", () => {
    expect(hasRawFormats({ kind: "article", slug: "a" })).toBe(true);
    expect(hasRawFormats({ kind: "song", slug: "s" })).toBe(true);
    expect(hasRawFormats({ kind: "album", slug: "b" })).toBe(false);
    expect(rawHref({ kind: "article", slug: "a" }, "md")).toBe("/articles/a.md");
    expect(rawHref({ kind: "song", slug: "s" }, "txt")).toBe("/songs/s.txt");
  });
});

describe("addressOf", () => {
  test("hrefOf で作ったパスから元に戻る", () => {
    for (const kind of kinds) {
      const item: Addressable = { kind, slug: "a-b" };
      expect(addressOf(hrefOf(item))).toEqual({ item });
    }
  });

  test("URL がエンコードした slug も元に戻る", () => {
    const item: Addressable = { kind: "article", slug: "日本 語" };
    expect(addressOf(new URL(hrefOf(item), "https://example.com").pathname)).toEqual({ item });
  });

  test("rawHref で作ったパスから、項目と形式に戻る", () => {
    for (const kind of itemKinds) {
      const item = { kind, slug: "a" };
      for (const format of rawFormats) {
        expect(addressOf(rawHref(item, format))).toEqual({ item, format });
      }
    }
  });

  test("本文の形式を持たない種類では、拡張子も slug の一部", () => {
    expect(addressOf("/albums/b.md")).toEqual({ item: { kind: "album", slug: "b.md" } });
  });

  test("項目を指さないパスは null", () => {
    for (const path of ["/", "/articles", "/articles/", "/articles/page/2", "/search", "/unknown/a", "/articles/%E3"]) {
      expect(addressOf(path)).toBeNull();
    }
  });
});

describe("sitePathOf", () => {
  const origin = "https://example.com";

  test("サイト内の URL はパス・クエリ・フラグメントにする", () => {
    expect(sitePathOf("https://example.com/articles/a?list=l#h", origin)).toBe("/articles/a?list=l#h");
    expect(sitePathOf("/articles/a", origin)).toBe("/articles/a");
  });

  test("別の origin は null", () => {
    expect(sitePathOf("https://example.org/articles/a", origin)).toBeNull();
    expect(sitePathOf("http://example.com/articles/a", origin)).toBeNull();
  });
});

describe("isExternalHref", () => {
  const origin = "https://example.com";

  test("別の origin の Web ページだけが外部", () => {
    expect(isExternalHref("https://example.org/a", origin)).toBe(true);
    expect(isExternalHref("//example.org/a", origin)).toBe(true);
    expect(isExternalHref("http://example.com/a", origin)).toBe(true);
    expect(isExternalHref("https://example.com/a", origin)).toBe(false);
    expect(isExternalHref("/a", origin)).toBe(false);
    expect(isExternalHref("#h", origin)).toBe(false);
    expect(isExternalHref("mailto:a@example.com", origin)).toBe(false);
  });
});

describe("sitePagePathOf", () => {
  const origin = "https://example.com";

  test("サイト内のページは、そのパスにする", () => {
    expect(sitePagePathOf("https://example.com/articles/a?list=l#h", origin)).toBe("/articles/a?list=l#h");
    expect(sitePagePathOf("/", origin)).toBe("/");
    expect(sitePagePathOf("/articles", origin)).toBe("/articles");
  });

  test("ページでない場所は null", () => {
    expect(sitePagePathOf(rssPath, origin)).toBeNull();
    expect(sitePagePathOf("/articles/a.md", origin)).toBeNull();
    expect(sitePagePathOf("https://example.com/songs/s.txt", origin)).toBeNull();
    expect(sitePagePathOf("/api/preview", origin)).toBeNull();
    expect(sitePagePathOf("/articles/a/opengraph-image", origin)).toBeNull();
  });

  test("外部と、今のページからの相対の href は null", () => {
    expect(sitePagePathOf("https://example.org/", origin)).toBeNull();
    expect(sitePagePathOf("//example.org/", origin)).toBeNull();
    expect(sitePagePathOf("#", origin)).toBeNull();
    expect(sitePagePathOf("articles/a", origin)).toBeNull();
    expect(sitePagePathOf("mailto:a@example.com", origin)).toBeNull();
  });
});
