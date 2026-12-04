import { defineQuery } from "next-sanity";
import type { SearchSort } from "@/lib/model/repository";
import type { ContentKind } from "@/lib/model/types";
import { digestSourceLength } from "@/lib/model/excerpt";
import { sanityTypeOf } from "./kinds";
import { searchFieldsOf } from "./search";

// 省略する条件には null を渡す（GROQ は渡されていないパラメータを参照するとエラーになる）
// slug のない文書は存在しないものとして扱う。参照は辿る前に絞る（辿った後の [条件] は配列でなく各要素に掛かる）

const hasSlug = /* groq */ `defined(slug.current)`;
const refHasSlug = /* groq */ `defined(@->slug.current)`;

const imageAssetProjection = /* groq */ `{ url, "width": metadata.dimensions.width, "height": metadata.dimensions.height }`;
// 一覧の項目には本文を送らず、抜粋と文字数に要る原文の先頭と長さだけを送る（model の digestSourceOf と同じ値になる）。
// GROQ の length() と string::split(s, "") はコードポイント単位。文字列の範囲 s[a...b] は null になるので使えない。
// 欄ごとに同じ式を書かないよう、{ "text": 欄 } に続けて使う
const digestSourceProjection = /* groq */ `{
    "head": array::join(string::split(text, "")[0...${digestSourceLength}], ""),
    "length": length(text)
  }`;
const articleSummaryFields = `"image": image.asset->${imageAssetProjection}, "body": null,
    "digestSource": ({ "text": coalesce(body, "") })${digestSourceProjection}`;
const songSummaryFields = `"description": null, "lyrics": null,
    "digestSource": ({ "text": coalesce(description, "") })${digestSourceProjection}`;
const articleProjection = /* groq */ `{ ..., "tags": tags[${refHasSlug}]->, "image": image.asset->${imageAssetProjection} }`;
const articleSummaryProjection = /* groq */ `{ ..., "tags": tags[${refHasSlug}]->, ${articleSummaryFields} }`;
const songProjection = /* groq */ `{ ..., "tags": tags[${refHasSlug}]-> }`;
const songSummaryProjection = /* groq */ `{ ..., "tags": tags[${refHasSlug}]->, ${songSummaryFields} }`;
const postListProjection = /* groq */ `{ ..., "tags": tags[${refHasSlug}]->, "posts": posts[${refHasSlug}]->${articleSummaryProjection} }`;
const albumProjection = /* groq */ `{ ..., "tags": tags[${refHasSlug}]->, "tracks": tracks[${refHasSlug}]->${songSummaryProjection} }`;
const addressProjection = /* groq */ `{ _type, "slug": slug.current }`;
const collectionSummaryProjection = /* groq */ `{ ..., "tags": tags[${refHasSlug}]-> }`;
// 種類の混ざった一覧の項目。種類ごとの一覧の項目と同じ形にする
const contentSummaryProjection = /* groq */ `{
    ...,
    "tags": tags[${refHasSlug}]->,
    _type == "${sanityTypeOf.article}" => { ${articleSummaryFields} },
    _type == "${sanityTypeOf.song}" => { ${songSummaryFields} }
  }`;

const articleFilter = /* groq */ `_type == "${sanityTypeOf.article}" && ${hasSlug}
  && ($slugs == null || slug.current in $slugs)
  && !(slug.current in coalesce($exclude, []))`;

export const articleBySlugQuery = defineQuery(`*[_type == "${sanityTypeOf.article}" && slug.current == $slug][0]${articleProjection}`);

export const articleListQuery = defineQuery(`{
  "items": *[${articleFilter}] | order(_createdAt desc) [$start...$end]${articleSummaryProjection},
  "total": count(*[${articleFilter}])
}`);

export const relatedArticlesQuery = defineQuery(`*[_type == "${sanityTypeOf.article}" && ${hasSlug} && slug.current != $slug && count((tags[]->slug.current)[@ in $tagSlugs]) > 0]
    | order(_createdAt desc) [0...$limit]${articleSummaryProjection}`);

export const articleAddressesQuery = defineQuery(`*[${articleFilter}] | order(_createdAt desc)${addressProjection}`);


export const articleSlugsQuery = defineQuery(`*[_type == "${sanityTypeOf.article}" && ${hasSlug}].slug.current`);

export const songBySlugQuery = defineQuery(`*[_type == "${sanityTypeOf.song}" && slug.current == $slug][0]${songProjection}`);

export const songListQuery = defineQuery(`{
  "items": *[_type == "${sanityTypeOf.song}" && ${hasSlug}] | order(_createdAt desc) [$start...$end]${songSummaryProjection},
  "total": count(*[_type == "${sanityTypeOf.song}" && ${hasSlug}])
}`);

export const songAddressesQuery = defineQuery(`*[_type == "${sanityTypeOf.song}" && ${hasSlug}] | order(_createdAt desc)${addressProjection}`);

export const songSlugsQuery = defineQuery(`*[_type == "${sanityTypeOf.song}" && ${hasSlug}].slug.current`);

export const postListBySlugQuery = defineQuery(`*[_type == "${sanityTypeOf.postList}" && slug.current == $slug][0]${postListProjection}`);

export const postListListQuery = defineQuery(`{
  "items": *[_type == "${sanityTypeOf.postList}" && ${hasSlug}] | order(_createdAt desc) [$start...$end]${collectionSummaryProjection},
  "total": count(*[_type == "${sanityTypeOf.postList}" && ${hasSlug}])
}`);

export const postListsContainingQuery = defineQuery(`*[_type == "${sanityTypeOf.postList}" && ${hasSlug} && $articleSlug in posts[]->slug.current] | order(_createdAt desc)${collectionSummaryProjection}`);

export const postListSlugsQuery = defineQuery(`*[_type == "${sanityTypeOf.postList}" && ${hasSlug}].slug.current`);

export const albumBySlugQuery = defineQuery(`*[_type == "${sanityTypeOf.album}" && slug.current == $slug][0]${albumProjection}`);

export const albumListQuery = defineQuery(`{
  "items": *[_type == "${sanityTypeOf.album}" && ${hasSlug}] | order(_createdAt desc) [$start...$end]${collectionSummaryProjection},
  "total": count(*[_type == "${sanityTypeOf.album}" && ${hasSlug}])
}`);

export const albumsContainingQuery = defineQuery(`*[_type == "${sanityTypeOf.album}" && ${hasSlug} && $songSlug in tracks[]->slug.current] | order(_createdAt desc)${collectionSummaryProjection}`);

export const albumSlugsQuery = defineQuery(`*[_type == "${sanityTypeOf.album}" && ${hasSlug}].slug.current`);

export const tagBySlugQuery = defineQuery(`*[_type == "${sanityTypeOf.tag}" && slug.current == $slug][0]`);

export const allTagsQuery = defineQuery(`*[_type == "${sanityTypeOf.tag}" && ${hasSlug}] | order(_createdAt asc)`);

export const tagSlugsQuery = defineQuery(`*[_type == "${sanityTypeOf.tag}" && ${hasSlug}].slug.current`);

// タグを持つ文書の型は問わない（どの型の文書でも、そのタグを参照していれば含める）
const taggedFilter = /* groq */ `${hasSlug} && $tagSlug in tags[]->slug.current`;

export const taggedListQuery = defineQuery(`{
  "items": *[${taggedFilter}] | order(_createdAt desc) [$start...$end]${contentSummaryProjection},
  "total": count(*[${taggedFilter}])
}`);

export const siteSettingsQuery = defineQuery(`*[_type == "globalSettings"][0]{
  ...,
  "avatar": avatar.asset->url,
  "topLogo": topLogo.asset->${imageAssetProjection},
  "banner": banner.asset->url,
  "favicon": favicon.asset->url,
  "appleTouchIcon": appleTouchIcon.asset->url
}`);

export const linkListsQuery = defineQuery(`*[_type == "linkList" && id.current in $ids]{ ..., "item": item[]-> }`);

export const taggedAddressesQuery = defineQuery(`*[${taggedFilter}] | order(_createdAt desc)${addressProjection}`);

// タグは参照を辿らずに references() で照らし合わせる。条件の中で -> を使うと、text::query の当たり方が変わって件数が減る
const textMatch = (Object.entries(searchFieldsOf) as [ContentKind, string[]][])
  .map(([kind, fields]) => `(_type == "${sanityTypeOf[kind]}" && [${fields.join(", ")}] match text::query($search))`)
  .join(" || ");
const searchFilter = /* groq */ `_type in $types && ${hasSlug} && ($search == null || ${textMatch})
  && ($tags == null || references(*[_type == "${sanityTypeOf.tag}" && slug.current in $tags]._id))
  && ($from == null || dateTime(_createdAt) >= dateTime($from))
  && ($before == null || dateTime(_createdAt) < dateTime($before))`;

// 題名はどの種類にもあるので、ほかの欄より重くする。relevance は $search があるときだけ使う
const otherSearchFields = [...new Set(Object.values(searchFieldsOf).flat())].filter((field) => field !== "title");
const searchOrders: Record<SearchSort, string> = {
  relevance: `score(boost(title match text::query($search), 3), [${otherSearchFields.join(", ")}] match text::query($search))
    | order(_score desc, _createdAt desc)`,
  newest: `order(_createdAt desc)`,
  oldest: `order(_createdAt asc)`,
};

const searchQueryOrderedBy = (order: string) => defineQuery(`{
  "items": *[${searchFilter}] | ${order} [$start...$end]${contentSummaryProjection},
  "total": count(*[${searchFilter}])
}`);

const searchAddressesQueryOrderedBy = (order: string) => defineQuery(`*[${searchFilter}] | ${order}${addressProjection}`);

export const searchQueries: Record<SearchSort, string> = {
  relevance: searchQueryOrderedBy(searchOrders.relevance),
  newest: searchQueryOrderedBy(searchOrders.newest),
  oldest: searchQueryOrderedBy(searchOrders.oldest),
};

export const searchAddressesQueries: Record<SearchSort, string> = {
  relevance: searchAddressesQueryOrderedBy(searchOrders.relevance),
  newest: searchAddressesQueryOrderedBy(searchOrders.newest),
  oldest: searchAddressesQueryOrderedBy(searchOrders.oldest),
};
