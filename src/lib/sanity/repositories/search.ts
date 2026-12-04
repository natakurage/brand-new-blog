import type { SearchQuery, SearchRepository, SearchSort } from "@/lib/model/repository";
import { contentKinds } from "@/lib/model/types";
import { searchAddressesQueries, searchQueries } from "../queries";
import { toAddress, toContentSummary } from "../mappers";
import { sanityTypeOf } from "../kinds";
import type { SanityContentSummaryResolved } from "../types";
import { sliceOf, type ClientFor } from "../fetchOptions";
import { textQueryOf } from "../search";

type SearchParams = {
  search: string | null;
  types: string[];
  tags: string[] | null;
  from: string | null;
  before: string | null;
};

// 構文の文字だけの検索語は語が残らず、そのまま渡すと全件に当たるので、照らし合わせずに空にする
const paramsOf = ({ text, kinds, tags, createdFrom, createdBefore }: SearchQuery): SearchParams | null => {
  const search = text ? textQueryOf(text) : null;
  if (search === "") {
    return null;
  }
  return {
    search,
    types: (kinds.length > 0 ? kinds : contentKinds).map((kind) => sanityTypeOf[kind]),
    tags: tags.length > 0 ? tags : null,
    from: createdFrom?.toISOString() ?? null,
    before: createdBefore?.toISOString() ?? null,
  };
};

const sortOf = ({ sort }: SearchQuery, { search }: SearchParams): SearchSort =>
  sort === "relevance" && search === null ? "newest" : sort;

export const createSanitySearchRepository = (clientFor: ClientFor): SearchRepository => ({
  async search(query, page, ctx) {
    const params = paramsOf(query);
    if (!params) {
      return { items: [], total: 0 };
    }
    const result = await clientFor(ctx).fetch<{ items: SanityContentSummaryResolved[]; total: number }>(
      searchQueries[sortOf(query, params)],
      { ...params, ...sliceOf(page) },
    );
    return { items: result.items.map(toContentSummary), total: result.total };
  },

  async addresses(query, ctx) {
    const params = paramsOf(query);
    if (!params) {
      return [];
    }
    const entries = await clientFor(ctx).fetch<{ _type: string; slug: string }[]>(searchAddressesQueries[sortOf(query, params)], params);
    return entries.map(toAddress);
  },
});
