import type { License } from "./license";

export type Kind = ContentKind | Tag["kind"];

export type Addressable = { kind: Kind; slug: string };

export interface ImageAsset {
  url: string;
  width: number;
  height: number;
}

export interface LinkItem {
  href: string;
  name: string;
}

export interface Tag {
  kind: "tag";
  slug: string;
  name: string;
  contentWarning?: string;
  // このタグの付いた内容は、縦書きでも読めるようにする
  readableVertically: boolean;
}

export interface GlobalSettings {
  siteName: string;
  description: string;
  author: string;
  authorUrl?: string;
  // 「Copyright © 年」に続く権利者の表記。前置きと年は表示する側が付ける
  copyright: string;
  donate?: string;
  donateUrl?: string;
  bio: string;
  contactUrl?: string;
  useSidebar: boolean;
  showRelatedPosts: boolean;
  showNewPosts: boolean;
  itemsPerPage: number;
  recommendedPosts: string[];
  socials: LinkItem[];
  navbarPages: LinkItem[];
  footerPages: LinkItem[];
  avatar?: string;
  topLogo?: ImageAsset;
  banner?: string;
  favicon: string;
  appleTouchIcon: string;
}

// kind を持たない共通部分。kind は末端の型でリテラルとして決める
export interface ContentBase {
  title: string;
  slug: string;
  description?: string;
  tags: Tag[];
}

export interface WorkBase extends ContentBase {
  createdAt: Date;
  updatedAt: Date;
  license: License;
}

export interface ArticleMeta extends WorkBase {
  kind: "article";
  mainImage?: ImageAsset;
}

export interface BlogPost extends ArticleMeta, Digest {
  content: string;
}

export interface SongMeta extends WorkBase {
  kind: "song";
  artist: string[];
  credit: string[];
  releaseDate?: string;
  url: string[];
  streamUrl?: string;
}

export interface Song extends SongMeta, Digest {
  content: string;
  lyrics?: string;
}

export interface PostListMeta extends ContentBase {
  kind: "postList";
}

export interface PostList extends PostListMeta {
  // 読む順
  items: ArticleSummary[];
  // 一覧に見せるときだけ逆に並べる（連載を新しい話から見せるなど）
  displayReversed: boolean;
}

export interface AlbumMeta extends WorkBase {
  kind: "album";
  releaseDate?: string;
  artist: string[];
  credit: string[];
}

export interface Album extends AlbumMeta {
  items: SongSummary[];
}

export type Content = BlogPost | Song | PostList | Album;

export type EntryOf<K extends Kind> = Extract<Content | Tag, { kind: K }>;

export interface Digest {
  excerpt: string;
  length: number;
  readingMinutes: number;
}

export type ArticleSummary = ArticleMeta & Digest;
export type SongSummary = SongMeta & Digest;
export type PostListSummary = PostListMeta;
export type AlbumSummary = AlbumMeta;

export type ItemSummary = ArticleSummary | SongSummary;
export type CollectionSummary = PostListSummary | AlbumSummary;
export type ContentSummary = ItemSummary | CollectionSummary;

export type ItemKind = ItemSummary["kind"];
export type CollectionKind = CollectionSummary["kind"];
export type ContentKind = ContentSummary["kind"];
export type WorkKind = Extract<ContentSummary, WorkBase>["kind"];

type TraitsOf<K extends Kind> = {
  content: K extends ContentKind ? true : false;
  item: K extends ItemKind ? true : false;
  work: K extends WorkKind ? true : false;
};

// 型は実行時に消えるので、種類だけから性質を判定するための表を置く
const kindTraits: { [K in Kind]: TraitsOf<K> } = {
  article: { content: true, item: true, work: true },
  song: { content: true, item: true, work: true },
  postList: { content: true, item: false, work: false },
  album: { content: true, item: false, work: true },
  tag: { content: false, item: false, work: false },
};

export const kinds = Object.keys(kindTraits) as Kind[];

export const isContentKind = (kind: Kind): kind is ContentKind => kindTraits[kind].content;
export const isItemKind = (kind: Kind): kind is ItemKind => kindTraits[kind].item;
export const isWorkKind = (kind: Kind): kind is WorkKind => kindTraits[kind].work;

export const contentKinds = kinds.filter(isContentKind);

export const itemKinds = kinds.filter(isItemKind);

export const isReadableVertically = (content: ContentBase): boolean => content.tags.some((tag) => tag.readableVertically);

export const hasDigest = <T extends ContentBase>(value: T): value is Extract<T, Digest> => "excerpt" in value;

export const isWork = <T extends ContentBase>(value: T): value is Extract<T, WorkBase> => "createdAt" in value;

type ItemKindIn<C extends CollectionKind> = Extract<PostList | Album, { kind: C }>["items"][number]["kind"];

export const itemKindIn: { [C in CollectionKind]: ItemKindIn<C> } = { postList: "article", album: "song" };

export const isCollectionKind = (kind: Kind): kind is CollectionKind => Object.hasOwn(itemKindIn, kind);
