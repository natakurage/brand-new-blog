import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import type { ArticleListQuery, PageRequest, ReadContext, Repositories, SearchQuery, SlugLookup } from "@/lib/model/repository";
import type { Addressable, ArticleMeta, EntryOf, Kind } from "@/lib/model/types";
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

// 種類を型引数のまま引けるように、種類ごとの型を対応づけた表として見る
const sourceLookups: { [K in Kind]: SlugLookup<EntryOf<K>> } = source;

async function findBySlug<K extends Kind>(kind: K, slug: string): Promise<EntryOf<K> | null> {
  "use cache";
  const result = await sourceLookups[kind].findBySlug(slug, await readContext());
  tagWith([documentTag({ kind, slug })], result ? documentsIn(result) : []);
  return result;
}

async function allSlugs(kind: Kind): Promise<string[]> {
  "use cache";
  tagWith([kindTag(kind)]);
  return sourceLookups[kind].allSlugs();
}

const slugLookupOf = <K extends Kind>(kind: K) => ({
  findBySlug: (slug: string) => findBySlug(kind, slug),
  allSlugs: () => allSlugs(kind),
});

const listed = (kind: Kind, items: Taggable[]) => tagWith([kindTag(kind)], items.flatMap(documentsIn));

const containing = (item: Addressable, collections: Taggable[]) => tagWith([containingTag(item)], collections.flatMap(documentsIn));

async function listArticles(query: ArticleListQuery) {
  "use cache";
  const page = await source.article.list(query, await readContext());
  listed("article", page.items);
  return page;
}

async function relatedArticles(article: ArticleMeta, limit: number) {
  "use cache";
  const items = await source.article.related(article, limit, await readContext());
  listed("article", items);
  return items;
}

// 識別子の一覧が変わるのは所属が変わるときだけなので、種類のタグだけを付ける
async function articleAddresses() {
  "use cache";
  tagWith([kindTag("article")]);
  return source.article.addresses(await readContext());
}

async function listSongs(page: PageRequest) {
  "use cache";
  const result = await source.song.list(page, await readContext());
  listed("song", result.items);
  return result;
}

async function songAddresses() {
  "use cache";
  tagWith([kindTag("song")]);
  return source.song.addresses(await readContext());
}

async function listPostLists(page: PageRequest) {
  "use cache";
  const result = await source.postList.list(page, await readContext());
  listed("postList", result.items);
  return result;
}

async function postListsContaining(articleSlug: string) {
  "use cache";
  const items = await source.postList.containing(articleSlug, await readContext());
  containing({ kind: "article", slug: articleSlug }, items);
  return items;
}

async function listAlbums(page: PageRequest) {
  "use cache";
  const result = await source.album.list(page, await readContext());
  listed("album", result.items);
  return result;
}

async function albumsContaining(songSlug: string) {
  "use cache";
  const items = await source.album.containing(songSlug, await readContext());
  containing({ kind: "song", slug: songSlug }, items);
  return items;
}

async function allTags() {
  "use cache";
  const tags = await source.tag.all(await readContext());
  listed("tag", tags);
  return tags;
}

async function taggedItems(tagSlug: string, page: PageRequest) {
  "use cache";
  const result = await source.tag.tagged(tagSlug, page, await readContext());
  tagWith([taggedTag], result.items.flatMap(documentsIn));
  return result;
}

async function taggedAddresses(tagSlug: string) {
  "use cache";
  tagWith([taggedTag]);
  return source.tag.taggedAddresses(tagSlug, await readContext());
}

// 検索条件ごとの結果は再利用されにくく、本文の変更でも結果が変わるため、キャッシュしない
async function search(query: SearchQuery, page: PageRequest) {
  return source.search.search(query, page, await readContext());
}

async function searchAddresses(query: SearchQuery) {
  return source.search.addresses(query, await readContext());
}

async function imageAssetOf(url: string) {
  "use cache";
  cacheLife("days");
  return source.images.assetOf(url);
}

async function imageUrlFor(url: string, width: number) {
  "use cache";
  cacheLife("days");
  return source.images.urlFor(url, width);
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
  article: {
    ...slugLookupOf("article"),
    list: listArticles,
    related: relatedArticles,
    addresses: articleAddresses,
  },
  song: { ...slugLookupOf("song"), list: listSongs, addresses: songAddresses },
  postList: {
    ...slugLookupOf("postList"),
    list: listPostLists,
    containing: postListsContaining,
  },
  album: {
    ...slugLookupOf("album"),
    list: listAlbums,
    containing: albumsContaining,
  },
  tag: { ...slugLookupOf("tag"), all: allTags, tagged: taggedItems, taggedAddresses },
  search: { search, addresses: searchAddresses },
  images: { assetOf: imageAssetOf, urlFor: imageUrlFor },
  siteSettings: { get: getSiteSettings },
};
