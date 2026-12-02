import * as v from "valibot";
import { notFound } from "next/navigation";
import { contentKinds } from "@/lib/model/types";
import {
  canonicalTags,
  searchKindParam,
  searchQueryParam,
  searchSinceParam,
  searchSortParam,
  searchTagParam,
  searchUntilParam,
} from "./href";
import { defaultSortOf, searchSorts, type SearchConditions } from "./search";

export const PageNumber = v.pipe(v.string(), v.regex(/^[1-9]\d*$/), v.transform(Number));

export const SlugParam = v.pipe(v.string(), v.minLength(1));

const parseOrNotFound = <S extends v.GenericSchema>(schema: S, input: unknown): v.InferOutput<S> => {
  const result = v.safeParse(schema, input);
  if (!result.success) {
    notFound();
  }
  return result.output;
};

// ルートにあってスキーマにないキーも型エラーにする
export const parseParams = <S extends v.GenericSchema, I extends v.InferInput<S>>(
  schema: S,
  input: I & Record<Exclude<keyof I, keyof v.InferInput<S>>, never>,
): v.InferOutput<S> => parseOrNotFound(schema, input);

// クエリには任意のキーが付きうるので、余分なキーは許す。
// 入力の型が Record なので、スキーマに必須キーがあると型エラーになる（クエリは必ず optional で受ける）。
// optional なキーの値の型は TypeScript の仕様上照合されず、実行時の検証だけが頼り
export const parseSearchParams = <S extends v.GenericSchema>(schema: S, input: v.InferInput<S>): v.InferOutput<S> =>
  parseOrNotFound(schema, input);

export const PageParams = v.strictObject({ page: PageNumber });

export const SlugParams = v.strictObject({ slug: SlugParam });

export const SlugPageParams = v.strictObject({ slug: SlugParam, page: PageNumber });

// 形だけを見る。暦にない日付かどうかは、暦を知る toSearchQuery が決める。
// フォームの空の日付の欄は空文字で届くので、指定なしとして受け入れる
const DateParam = v.pipe(v.string(), v.union([v.literal(""), v.pipe(v.string(), v.regex(/^\d{4}-\d{2}-\d{2}$/))]));

// 同じキーを繰り返したクエリは配列で届く
const OneOrMany = v.pipe(v.union([v.string(), v.array(v.string())]), v.transform((value) => [value].flat()));

const SearchParams = v.object({
  [searchQueryParam]: v.optional(v.pipe(v.string(), v.trim()), ""),
  [searchKindParam]: v.optional(
    v.pipe(OneOrMany, v.array(v.picklist(contentKinds)), v.transform((kinds) => contentKinds.filter((k) => kinds.includes(k)))),
    [],
  ),
  // 存在しないタグの slug は、当たるものがないだけなので受け入れる
  [searchTagParam]: v.optional(v.pipe(OneOrMany, v.array(SlugParam), v.transform(canonicalTags)), []),
  [searchSinceParam]: v.optional(DateParam, ""),
  [searchUntilParam]: v.optional(DateParam, ""),
  // 空は既定の順（フォームの最初の選択肢）
  [searchSortParam]: v.optional(v.pipe(v.string(), v.union([v.literal(""), v.picklist(searchSorts)])), ""),
  page: v.optional(PageNumber, "1"),
});

export const parseSearchConditions = (input: v.InferInput<typeof SearchParams>): { conditions: SearchConditions; page: number } => {
  const params = parseSearchParams(SearchParams, input);
  const text = params[searchQueryParam];
  const requested = params[searchSortParam] || defaultSortOf(text);
  const sort = requested === "relevance" && !text ? "newest" : requested;
  return {
    conditions: {
      text,
      kinds: params[searchKindParam],
      tags: params[searchTagParam],
      since: params[searchSinceParam] || null,
      until: params[searchUntilParam] || null,
      sort,
    },
    page: params.page,
  };
};
