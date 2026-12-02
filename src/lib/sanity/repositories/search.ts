import type { SearchQuery, SearchRepository } from "@/lib/model/repository";
import { contentKinds, type ContentKind } from "@/lib/model/types";
import { searchAddressesQuery, searchQuery } from "../queries";
import { toAddress, toContentSummary } from "../mappers";
import { sanityTypeOf, type SanityEntryOf } from "../kinds";
import { sliceOf, type ClientFor } from "../fetchOptions";
import { textQueryOf } from "../search";

// 構文の文字だけの検索語は語が残らず、そのまま渡すと全件に当たるので、照らし合わせずに空にする
const paramsOf = ({ text, kinds, tags }: SearchQuery): { search: string | null; types: string[]; tags: string[] | null } | null => {
  const search = text ? textQueryOf(text) : null;
  if (search === "") {
    return null;
  }
  const types = (kinds.length > 0 ? kinds : contentKinds).map((kind) => sanityTypeOf[kind]);
  return { search, types, tags: tags.length > 0 ? tags : null };
};

export const createSanitySearchRepository = (clientFor: ClientFor): SearchRepository => ({
  async search(query, page, ctx) {
    const params = paramsOf(query);
    if (!params) {
      return { items: [], total: 0 };
    }
    const result = await clientFor(ctx).fetch<{ items: SanityEntryOf[ContentKind][]; total: number }>(
      searchQuery,
      { ...params, ...sliceOf(page) },
    );
    return { items: result.items.map(toContentSummary), total: result.total };
  },

  async addresses(query, ctx) {
    const params = paramsOf(query);
    if (!params) {
      return [];
    }
    const entries = await clientFor(ctx).fetch<{ _type: string; slug: string }[]>(searchAddressesQuery, params);
    return entries.map(toAddress);
  },
});
