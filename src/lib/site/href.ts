import { defaultSortOf, type SearchConditions } from "./search";
import {
  contentKinds,
  isItemKind,
  isWorkKind,
  type Addressable,
  type ContentKind,
  type ItemKind,
  type Kind,
  type WorkKind,
} from "@/lib/model/types";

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

// 本文を持つもの（ItemKind）は、本文をそのままの形式でも配る（app/api/raw と next.config の rewrites）
export type RawAddressable = Addressable & { kind: ItemKind };

export const hasRawFormats = (item: Addressable): item is RawAddressable => isItemKind(item.kind);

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

// 作品（WorkKind）には、それぞれの OG 画像がある（opengraph-image.tsx）
type OgImageAddressable = Addressable & { kind: WorkKind };

export const hasOgImage = (item: Addressable): item is OgImageAddressable => isWorkKind(item.kind);

const ogImageSegment = "opengraph-image";

export const ogImageHref = (item: OgImageAddressable): string => {
  return `${hrefOf(item)}/${ogImageSegment}`;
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

// 値は持たず、あるかどうかだけで、縦書きビューアーを開いていることを表す
export const verticalParam = "vertical";

export const verticalHref = (href: string): string => {
  const at = href.indexOf("?");
  const params = new URLSearchParams(at === -1 ? "" : href.slice(at + 1));
  params.set(verticalParam, "");
  return `${at === -1 ? href : href.slice(0, at)}?${params}`;
};

export const searchPath = "/search";

export const canonicalTags = (tags: string[]): string[] => [...new Set(tags)].sort();

export const searchQueryParam = "q";

export const searchKindParam = "kind";

export const searchTagParam = "tag";

export const searchSinceParam = "since";

export const searchUntilParam = "until";

export const searchSortParam = "sort";

export const rssPath = "/rss";

export const sitemapPath = "/sitemap.xml";

export const robotsPath = "/robots.txt";

export const faviconPath = "/favicon.ico";

// 別のサイトの Web ページ。mailto: などや、今のページからの相対の href は含まない
export const isExternalHref = (href: string, origin: string): boolean => {
  if (!URL.canParse(href, origin)) {
    return false;
  }
  const url = new URL(href, origin);
  return (url.protocol === "http:" || url.protocol === "https:") && url.origin !== new URL(origin).origin;
};

// サイトが定義した、ページでない場所。ルートハンドラやメタデータのファイルを足したら、ここにも足す
const nonPagePaths = new Set<string>([rssPath, sitemapPath, robotsPath, faviconPath]);
const apiPathPrefix = "/api/";

// サイト内のページを指すなら、そのパス（クエリ・フラグメントを含む）を返す。
// "#" や "foo" のような相対の href は今のページからの相対なので、サイト内のパスとしては扱わない
export const sitePagePathOf = (href: string, origin: string): string | null => {
  if (!href.startsWith("/") && !URL.canParse(href)) {
    return null;
  }
  const path = sitePathOf(href, origin);
  if (path === null) {
    return null;
  }
  const { pathname } = new URL(path, origin);
  const isPage = !nonPagePaths.has(pathname)
    && !pathname.startsWith(apiPathPrefix)
    && pathname.split("/").at(-1) !== ogImageSegment
    && !addressOf(pathname)?.format;
  return isPage ? path : null;
};

// サイト全体の OG 画像（app/opengraph-image.tsx）
export const siteOgImagePath = `/${ogImageSegment}`;

// 同じ条件が同じ URL になるよう、種類とタグは決まった順に並べる
export const searchHref = ({ text, kinds, tags, since, until, sort }: SearchConditions, n: number): string => {
  const params = new URLSearchParams();
  if (text) {
    params.set(searchQueryParam, text);
  }
  for (const kind of contentKinds.filter((k) => kinds.includes(k))) {
    params.append(searchKindParam, kind);
  }
  for (const tag of canonicalTags(tags)) {
    params.append(searchTagParam, tag);
  }
  if (since !== null) {
    params.set(searchSinceParam, since);
  }
  if (until !== null) {
    params.set(searchUntilParam, until);
  }
  if (sort !== defaultSortOf(text)) {
    params.set(searchSortParam, sort);
  }
  if (n !== 1) {
    params.set("page", String(n));
  }
  const query = params.toString();
  return query ? `${searchPath}?${query}` : searchPath;
};
