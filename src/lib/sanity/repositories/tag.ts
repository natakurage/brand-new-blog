import type { TagRepository } from "@/lib/model/repository";
import { allTagsQuery, taggedAddressesQuery, taggedListQuery, tagBySlugQuery, tagSlugsQuery } from "../queries";
import { toAddress, toContentSummary, toTag } from "../mappers";
import type { SanityEntryOf } from "../kinds";
import type { SanityContentSummaryResolved } from "../types";
import { sliceOf, type ClientFor } from "../fetchOptions";
import { slugLookup } from "./capabilities";

export const createSanityTagRepository = (clientFor: ClientFor): TagRepository => ({
  ...slugLookup(clientFor, { bySlugQuery: tagBySlugQuery, slugsQuery: tagSlugsQuery, map: toTag }),

  async all(ctx) {
    const tags = await clientFor(ctx).fetch<SanityEntryOf["tag"][]>(allTagsQuery);
    // Sanity は slug の重複を防がないので、同じ slug は古いものだけを残す（slug がタグの識別子）
    return [...Map.groupBy(tags.map(toTag), (tag) => tag.slug).values()].map(([first]) => first);
  },

  async tagged(tagSlug, page, ctx) {
    const result = await clientFor(ctx).fetch<{ items: SanityContentSummaryResolved[]; total: number }>(
      taggedListQuery,
      { tagSlug, ...sliceOf(page) },
    );
    return { items: result.items.map(toContentSummary), total: result.total };
  },

  async taggedAddresses(tagSlug, ctx) {
    const entries = await clientFor(ctx).fetch<{ _type: string; slug: string }[]>(taggedAddressesQuery, { tagSlug });
    return entries.map(toAddress);
  },
});
