import type { Addressable } from "./href";
import type { CollectionSummary, Content, ItemSummary, Kind, Tag } from "./types";
import type { Change } from "./change";

// キャッシュの無効化に使う名前。結果に含まれる文書ごとのタグと、どの文書が含まれるかが変わりうる結果に付ける種類ごとのタグがある

export const kindTag = (kind: Kind): string => kind;

export const documentTag = ({ kind, slug }: Addressable): string => `${kind}:${slug}`;

// その種類のどの文書が変わっても無効になるタグ。種類のタグは所属の変更でしか無効にならないので、文書ごとのタグの代わりには使えない
export const anyDocumentTag = (kind: Kind): string => `${kind}:*`;

export const siteSettingsTag = "siteSettings";

// タグの付いたものを種類をまたいで集めた一覧（タグのページ）に付ける。タグは種類によらず内容が持つので、種類のタグでなくこれ1つで表す
export const taggedTag = "tagged";

// その項目を含むリスト・アルバムの一覧に付ける。項目が加わったリストは、まだその一覧に含まれていないので文書のタグでは無効にならない
export const containingTag = (item: Addressable): string => `containing:${documentTag(item)}`;

export type Taggable = Content | ItemSummary | CollectionSummary | Tag;

export const documentsIn = (value: Taggable): Addressable[] => {
  if (value.kind === "tag") {
    return [value];
  }
  const items = "items" in value ? value.items.flatMap(documentsIn) : [];
  return [value, ...value.tags, ...items];
};

// 結果に付けるタグ。上限を超えるときは、文書ごとのタグを種類ごとの anyDocumentTag に置き換える（粗くなるが無効化は漏れない）
export const tagsFor = (tags: string[], documents: Addressable[], limit: number): string[] => {
  const documentTags = new Set(documents.map(documentTag));
  if (tags.length + documentTags.size <= limit) {
    return [...tags, ...documentTags];
  }
  return [...tags, ...new Set(documents.map((document) => anyDocumentTag(document.kind)))];
};

// 内容だけの変更では種類のタグを無効にしない。その文書を表示している結果は文書のタグで無効になる
export const tagsToInvalidate = (change: Change): string[] => {
  if (change.target === "siteSettings") {
    return [siteSettingsTag];
  }
  const { kind, slugs, membershipChanged, items } = change;
  return [
    ...(membershipChanged ? [kindTag(kind), taggedTag] : []),
    anyDocumentTag(kind),
    ...slugs.map((slug) => documentTag({ kind, slug })),
    ...items.map(containingTag),
  ];
};
