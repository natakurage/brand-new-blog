import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ArticleListQuery, PageRequest, ReadContext, Repositories, SlugLookup } from "@/lib/model/repository";
import type { Addressable, ArticleMeta, Content, Kind, Tag } from "@/lib/model/types";
import { containingTag, documentTag, documentsIn, kindTag, siteSettingsTag, taggedTag, tagsFor, type Taggable } from "./cacheTags";
import { source } from "./source";
import { isPreview } from "./preview";

// "use cache" の関数が外側の変数を取り込むとキャッシュのキーに入るため、各メソッドをモジュールの最上位の関数として書く

const readContext = async (): Promise<ReadContext> => ({ preview: await isPreview() });

// Next.js の cacheTag は1回に128個までで、超えた分は黙って捨てられる
const maxTags = 128;

const tagWith = (tags: string[], documents: Addressable[] = []) => {
  cacheLife("days");
  cacheTag(...tagsFor(tags, documents, maxTags));
};

const findBySlug = async <T extends Taggable>(
  kind: Kind,
  slug: string,
  find: (slug: string, ctx: ReadContext) => Promise<T | null>,
): Promise<T | null> => {
  const result = await find(slug, await readContext());
  tagWith([documentTag({ kind, slug })], result ? documentsIn(result) : []);
  return result;
};

const allSlugs = async (kind: Kind, all: () => Promise<string[]>): Promise<string[]> => {
  tagWith([kindTag(kind)]);
  return all();
};

const listed = (kind: Kind, items: Taggable[]) => tagWith([kindTag(kind)], items.flatMap(documentsIn));

const containing = (item: Addressable, collections: Taggable[]) => tagWith([containingTag(item)], collections.flatMap(documentsIn));

async function findArticle(slug: string) {
  "use cache";
  return findBySlug("article", slug, source.articles.findBySlug);
}

async function allArticleSlugs() {
  "use cache";
  return allSlugs("article", source.articles.allSlugs);
}

async function listArticles(query: ArticleListQuery) {
  "use cache";
  const page = await source.articles.list(query, await readContext());
  listed("article", page.items);
  return page;
}

async function relatedArticles(article: ArticleMeta, limit: number) {
  "use cache";
  const items = await source.articles.related(article, limit, await readContext());
  listed("article", items);
  return items;
}

// 識別子の一覧が変わるのは所属が変わるときだけなので、種類のタグだけを付ける
async function articleAddresses() {
  "use cache";
  tagWith([kindTag("article")]);
  return source.articles.addresses(await readContext());
}

async function searchArticleAddresses(text: string) {
  return source.articles.searchAddresses(text, await readContext());
}

// 検索語ごとの結果は再利用されにくく、本文の変更でも結果が変わるため、キャッシュしない
async function searchArticles(text: string, page: PageRequest) {
  return source.articles.search(text, page, await readContext());
}

async function findSong(slug: string) {
  "use cache";
  return findBySlug("song", slug, source.songs.findBySlug);
}

async function allSongSlugs() {
  "use cache";
  return allSlugs("song", source.songs.allSlugs);
}

async function listSongs(page: PageRequest) {
  "use cache";
  const result = await source.songs.list(page, await readContext());
  listed("song", result.items);
  return result;
}

async function songAddresses() {
  "use cache";
  tagWith([kindTag("song")]);
  return source.songs.addresses(await readContext());
}

async function findPostList(slug: string) {
  "use cache";
  return findBySlug("postList", slug, source.postLists.findBySlug);
}

async function allPostListSlugs() {
  "use cache";
  return allSlugs("postList", source.postLists.allSlugs);
}

async function listPostLists(page: PageRequest) {
  "use cache";
  const result = await source.postLists.list(page, await readContext());
  listed("postList", result.items);
  return result;
}

async function postListsContaining(articleSlug: string) {
  "use cache";
  const items = await source.postLists.containing(articleSlug, await readContext());
  containing({ kind: "article", slug: articleSlug }, items);
  return items;
}

async function findAlbum(slug: string) {
  "use cache";
  return findBySlug("album", slug, source.albums.findBySlug);
}

async function allAlbumSlugs() {
  "use cache";
  return allSlugs("album", source.albums.allSlugs);
}

async function listAlbums(page: PageRequest) {
  "use cache";
  const result = await source.albums.list(page, await readContext());
  listed("album", result.items);
  return result;
}

async function albumsContaining(songSlug: string) {
  "use cache";
  const items = await source.albums.containing(songSlug, await readContext());
  containing({ kind: "song", slug: songSlug }, items);
  return items;
}

async function findTag(slug: string) {
  "use cache";
  return findBySlug("tag", slug, source.tags.findBySlug);
}

async function allTagSlugs() {
  "use cache";
  return allSlugs("tag", source.tags.allSlugs);
}

async function taggedItems(tagSlug: string, page: PageRequest) {
  "use cache";
  const result = await source.tags.tagged(tagSlug, page, await readContext());
  tagWith([taggedTag], result.items.flatMap(documentsIn));
  return result;
}

async function taggedAddresses(tagSlug: string) {
  "use cache";
  tagWith([taggedTag]);
  return source.tags.taggedAddresses(tagSlug, await readContext());
}

async function getSiteSettings() {
  "use cache";
  tagWith([siteSettingsTag]);
  return source.siteSettings.get();
}

// プレビューかどうかはこの層が draft mode から決めるので、呼び出し側は ReadContext を渡さない
type WithoutContext<F> = F extends (...args: [...infer A, ReadContext]) => infer R ? (...args: A) => R : F;

export type SiteRepositories = {
  [R in keyof Repositories]: { [M in keyof Repositories[R]]: WithoutContext<Repositories[R][M]> };
};

export const repositories: SiteRepositories = {
  articles: {
    findBySlug: findArticle,
    allSlugs: allArticleSlugs,
    list: listArticles,
    related: relatedArticles,
    search: searchArticles,
    addresses: articleAddresses,
    searchAddresses: searchArticleAddresses,
  },
  songs: { findBySlug: findSong, allSlugs: allSongSlugs, list: listSongs, addresses: songAddresses },
  postLists: {
    findBySlug: findPostList,
    allSlugs: allPostListSlugs,
    list: listPostLists,
    containing: postListsContaining,
  },
  albums: {
    findBySlug: findAlbum,
    allSlugs: allAlbumSlugs,
    list: listAlbums,
    containing: albumsContaining,
  },
  tags: { findBySlug: findTag, allSlugs: allTagSlugs, tagged: taggedItems, taggedAddresses },
  siteSettings: { get: getSiteSettings },
};

type SiteSlugLookup<T> = { [M in keyof SlugLookup<T>]: WithoutContext<SlugLookup<T>[M]> };

// 種類から、その種類を slug で引くリポジトリを選ぶ
export const slugLookups: { [K in Kind]: SiteSlugLookup<Extract<Content | Tag, { kind: K }>> } = {
  article: repositories.articles,
  song: repositories.songs,
  postList: repositories.postLists,
  album: repositories.albums,
  tag: repositories.tags,
};
