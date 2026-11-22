import type { ContentKind, Kind } from "./types";

export type Addressable = { kind: Kind; slug: string };

const segments = {
  article: "articles",
  song: "songs",
  postList: "lists",
  album: "albums",
  tag: "tags",
} as const satisfies Record<Kind, string>;

// フレームワークのルートと照合するために型として出す（src/app/routes.test.ts）
export type SegmentOf<K extends Kind> = (typeof segments)[K];

// タグには一覧のページがなく、個々のタグのページだけがある
export const indexHref = (kind: ContentKind): string => `/${segments[kind]}`;

export const hrefOf = (item: Addressable): string => {
  return `/${segments[item.kind]}/${item.slug}`;
};

export const rawFormats = ["md", "txt"] as const;

export type RawFormat = typeof rawFormats[number];

// 本文をそのままの形式でも配っているのは記事だけ
type RawAddressable = Addressable & { kind: "article" };

export const hasRawFormats = (item: Addressable): item is RawAddressable => item.kind === "article";

export const rawHref = (article: RawAddressable, format: RawFormat): string => {
  return `${hrefOf(article)}.${format}`;
};

// opengraph-image.tsx を置いている種類だけ
export const ogImageHref = (item: Addressable & { kind: "article" | "song" | "album" }): string => {
  return `${hrefOf(item)}/opengraph-image`;
};

export const absoluteUrlOf = (item: Addressable, origin: string): string => {
  return new URL(hrefOf(item), origin).toString();
};

export const pageHref = (base: string, n: number): string => {
  return n === 1 ? base : `${base}/page/${n}`;
};
// どのリスト・アルバムの中で見ているかを表すクエリ。項目そのものの URL は hrefOf のまま
export const listParam = "list";

export const hrefIn = (item: Addressable, collection: Addressable): string => {
  return `${hrefOf(item)}?${new URLSearchParams({ [listParam]: collection.slug })}`;
};

export const searchPath = "/search";

// 検索語を渡すクエリパラメータの名前。検索欄のフォームの入力名にも使う
export const searchQueryParam = "q";

export const rssPath = "/rss";

// サイト全体の OG 画像（app/opengraph-image.tsx）
export const siteOgImagePath = "/opengraph-image";

export const searchHref = (q: string, n: number): string => {
  const params = new URLSearchParams({ [searchQueryParam]: q });
  if (n !== 1) {
    params.set("page", String(n));
  }
  return `${searchPath}?${params}`;
};
