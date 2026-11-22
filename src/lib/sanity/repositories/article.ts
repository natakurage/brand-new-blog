import type { ArticleRepository } from "@/lib/content/repository";
import {
  articleAddressesQuery,
  articleBySlugQuery,
  articleListQuery,
  articleSearchAddressesQuery,
  articleSearchQuery,
  articleSlugsQuery,
  relatedArticlesQuery,
} from "../queries";
import { toAddress, toArticleSummary, toBlogPost } from "../mappers";
import type { SanityBlogPostResolved } from "../types";
import { sliceOf, type ClientFor } from "../fetchOptions";
import { slugLookup } from "./capabilities";
import { textQueryOf } from "../search";

type ArticlePage = { items: SanityBlogPostResolved[]; total: number };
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
    const entries = await clientFor(ctx).fetch<SanityBlogPostResolved[]>(
      relatedArticlesQuery,
      { slug: article.slug, tagSlugs, limit },
    );
    return entries.map(toArticleSummary);
  },

  async addresses(ctx) {
    const entries = await clientFor(ctx).fetch<Address[]>(articleAddressesQuery, { slugs: null, exclude: null });
    return entries.map(toAddress);
  },

  async searchAddresses(text, ctx) {
    const search = textQueryOf(text);
    if (!search) {
      return [];
    }
    const entries = await clientFor(ctx).fetch<Address[]>(articleSearchAddressesQuery, { search });
    return entries.map(toAddress);
  },

  async search(text, page, ctx) {
    const search = textQueryOf(text);
    // 構文の文字だけの入力は語が残らず、そのまま渡すと全件に当たる
    if (!search) {
      return { items: [], total: 0 };
    }
    const result = await clientFor(ctx).fetch<ArticlePage>(articleSearchQuery, { search, ...sliceOf(page) });
    return { items: result.items.map(toArticleSummary), total: result.total };
  },
});
