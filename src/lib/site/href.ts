import type { Addressable, ContentKind, Kind } from "@/lib/model/types";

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

const kindOfSegment = new Map(Object.entries(segments).map(([kind, segment]) => [segment as string, kind as Kind]));

const decodeSegment = (segment: string): string | null => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return null;
  }
};

export const rawFormats = ["md", "txt"] as const;

export type RawFormat = typeof rawFormats[number];

// 本文をそのままの形式でも配っている種類（app/api/raw と next.config の rewrites）
export const rawKinds = ["article", "song"] as const;

export type RawKind = typeof rawKinds[number];

export type RawAddressable = Addressable & { kind: RawKind };

export const hasRawFormats = (item: Addressable): item is RawAddressable => (rawKinds as readonly Kind[]).includes(item.kind);

export const rawHref = (item: RawAddressable, format: RawFormat): string => {
  return `${hrefOf(item)}.${format}`;
};

// hrefOf・rawHref の逆。それ以外のパス（一覧・ページ送り・検索など）は null
export const addressOf = (pathname: string): { item: Addressable; format?: RawFormat } | null => {
  const [, segment, name, ...rest] = pathname.split("/");
  const kind = kindOfSegment.get(segment);
  if (!kind || !name || rest.length > 0) {
    return null;
  }
  const decoded = decodeSegment(name);
  if (decoded === null) {
    return null;
  }
  const format = rawFormats.find((f) => decoded.endsWith(`.${f}`));
  if (format && hasRawFormats({ kind, slug: decoded })) {
    return { item: { kind, slug: decoded.slice(0, -format.length - 1) }, format };
  }
  return { item: { kind, slug: decoded } };
};

// サイト内の URL ならサイト内のパス（クエリ・フラグメントを含む）を、外部の URL なら null を返す
export const sitePathOf = (href: string, origin: string): string | null => {
  const url = new URL(href, origin);
  return url.origin === new URL(origin).origin ? url.pathname + url.search + url.hash : null;
};

// opengraph-image.tsx を置いている種類だけ
const ogImageKinds = ["article", "song", "album"] as const;

type OgImageAddressable = Addressable & { kind: typeof ogImageKinds[number] };

export const hasOgImage = (item: Addressable): item is OgImageAddressable => (ogImageKinds as readonly Kind[]).includes(item.kind);

export const ogImageHref = (item: OgImageAddressable): string => {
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
