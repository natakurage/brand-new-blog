import type { ArticleRepository } from "@/lib/model/repository";
import {
  articleAddressesQuery,
  articleBySlugQuery,
  articleListQuery,
  articleSlugsQuery,
  relatedArticlesQuery,
} from "../queries";
import { toAddress, toArticleSummary, toBlogPost } from "../mappers";
import type { SanityBlogPostSummaryResolved } from "../types";
import { sliceOf, type ClientFor } from "../fetchOptions";
import { slugLookup } from "./capabilities";

type ArticlePage = { items: SanityBlogPostSummaryResolved[]; total: number };
type Address = { _type: string; slug: string };

export const createSanityArticleRepository = (clientFor: ClientFor): ArticleRepository => ({
  ...slugLookup(clientFor, { bySlugQuery: articleBySlugQuery, slugsQuery: articleSlugsQuery, map: toBlogPost }),

  async list({ page, slugs, exclude }, ctx) {
    const result = await clientFor(ctx).fetch<ArticlePage>(
      articleListQuery,
      { slugs: slugs ?? null, exclude: exclude ?? null, ...sliceOf(page) },
    );
    return { items: result.items.map(toArticleSummary), total: result.total };
  },

  async related(article, limit, ctx) {
    const tagSlugs = article.tags.map((tag) => tag.slug);
    const entries = await clientFor(ctx).fetch<SanityBlogPostSummaryResolved[]>(
      relatedArticlesQuery,
      { slug: article.slug, tagSlugs, limit },
    );
    return entries.map(toArticleSummary);
  },

  async addresses(ctx) {
    const entries = await clientFor(ctx).fetch<Address[]>(articleAddressesQuery, { slugs: null, exclude: null });
    return entries.map(toAddress);
  },
});
