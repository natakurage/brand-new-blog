import type {
  Addressable,
  Album,
  AlbumSummary,
  ArticleMeta,
  ArticleSummary,
  BlogPost,
  ContentKind,
  ContentSummary,
  EntryOf,
  GlobalSettings,
  ImageAsset,
  Kind,
  PostList,
  PostListSummary,
  Song,
  SongSummary,
  Tag,
} from "./types";

/*
 * 実装が守る契約
 * - 見つからないときは null を返す
 * - 通信やデータの異常は例外を投げる（null に変換しない）
 * - 戻り値は正規化済み：参照切れの要素は除かれ、必須のフィールドは埋まっている
 */

export type Page<T> = { items: T[]; total: number };

// page は 1 始まり
export type PageRequest = { page: number; size: number };

// preview が true なら下書きを含めて読む
export type ReadContext = { preview: boolean };

// relevance は検索語との当たり具合の順。検索語がなければ newest として扱う
export type SearchSort = "relevance" | "newest" | "oldest";

// 空の条件では絞らない。kinds はどれかの種類、tags（slug）はどれかのタグが付いているもの。
// 作成日時は createdFrom 以上 createdBefore 未満
export type SearchQuery = {
  text: string;
  kinds: ContentKind[];
  tags: string[];
  createdFrom: Date | null;
  createdBefore: Date | null;
  sort: SearchSort;
};

export type ArticleListQuery = {
  page: PageRequest;
  slugs?: string[];
  exclude?: string[];
};

export interface SlugLookup<T> {
  findBySlug(slug: string, ctx: ReadContext): Promise<T | null>;
  // 静的生成用。公開済みのもののみを、重複なく返す
  allSlugs(): Promise<string[]>;
}

export interface PagedList<S> {
  list(page: PageRequest, ctx: ReadContext): Promise<Page<S>>;
}

export interface ArticleRepository extends SlugLookup<BlogPost> {
  list(query: ArticleListQuery, ctx: ReadContext): Promise<Page<ArticleSummary>>;
  // タグを共有する記事を、article 自身を除いて返す
  related(article: ArticleMeta, limit: number, ctx: ReadContext): Promise<ArticleSummary[]>;
  // 一覧に当たるものすべての識別子を、同じ順に返す。本文などを取らないので軽い
  addresses(ctx: ReadContext): Promise<Addressable[]>;
}

export interface SongRepository extends SlugLookup<Song>, PagedList<SongSummary> {
  addresses(ctx: ReadContext): Promise<Addressable[]>;
}

export interface PostListRepository extends SlugLookup<PostList>, PagedList<PostListSummary> {
  containing(articleSlug: string, ctx: ReadContext): Promise<PostListSummary[]>;
}

export interface AlbumRepository extends SlugLookup<Album>, PagedList<AlbumSummary> {
  containing(songSlug: string, ctx: ReadContext): Promise<AlbumSummary[]>;
}

export interface TagRepository extends SlugLookup<Tag> {
  all(ctx: ReadContext): Promise<Tag[]>;
  // 種類を問わず、新しい順に混ぜて返す
  tagged(tagSlug: string, page: PageRequest, ctx: ReadContext): Promise<Page<ContentSummary>>;
  taggedAddresses(tagSlug: string, ctx: ReadContext): Promise<Addressable[]>;
}

export interface SearchRepository {
  // 種類を問わず、新しい順に混ぜて返す
  search(query: SearchQuery, page: PageRequest, ctx: ReadContext): Promise<Page<ContentSummary>>;
  addresses(query: SearchQuery, ctx: ReadContext): Promise<Addressable[]>;
}

export interface ImageRepository {
  // 本文の Markdown のように URL だけで現れる画像の寸法を調べる。調べられなければ null
  assetOf(url: string): Promise<ImageAsset | null>;
  // 幅が width 以下に縮めた画像の URL。縮められなければ元の URL
  urlFor(url: string, width: number): Promise<string>;
}

export interface SiteSettingsRepository {
  get(): Promise<GlobalSettings>;
}

type SlugLookups = { [K in Kind]: SlugLookup<EntryOf<K>> };

export interface Repositories extends SlugLookups {
  article: ArticleRepository;
  song: SongRepository;
  postList: PostListRepository;
  album: AlbumRepository;
  tag: TagRepository;
  search: SearchRepository;
  images: ImageRepository;
  siteSettings: SiteSettingsRepository;
}
