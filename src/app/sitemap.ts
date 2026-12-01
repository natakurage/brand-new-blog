import type { MetadataRoute } from "next";
import { repositories } from "@/lib/data/repositories";
import { ORIGIN } from "@/lib/config";
import { isCollectionKind, isContentKind, kinds, type Kind } from "@/lib/model/types";
import { hrefOf, indexHref, pageHref } from "@/lib/site/href";
import { pageCount } from "@/lib/site/pagination";

type SitemapEntry = MetadataRoute.Sitemap[number];

function toAbsoluteUrl(path: string) {
	return new URL(path, ORIGIN).href;
}

function buildEntry(path: string, priority: number, changeFrequency: SitemapEntry["changeFrequency"] = "weekly"): SitemapEntry {
	return {
		url: toAbsoluteUrl(path),
		changeFrequency,
		priority,
	};
}

function buildPageEntries(basePath: string, totalItems: number, itemsPerPage: number, priority = 0.8): MetadataRoute.Sitemap {
	const totalPages = pageCount(totalItems, itemsPerPage);
	return Array.from({ length: totalPages }, (_, index) => ({
		url: toAbsoluteUrl(pageHref(basePath, index + 1)),
		changeFrequency: "weekly" as const,
		priority: index === 0 ? priority : 0.5,
	}));
}

async function detailEntries(kind: Kind, slugs: string[], itemsPerPage: number): Promise<MetadataRoute.Sitemap> {
	if (isCollectionKind(kind)) {
		const collections = await Promise.all(slugs.map((slug) => repositories[kind].findBySlug(slug)));
		return collections.flatMap((collection) => collection ? buildPageEntries(hrefOf(collection), collection.items.length, itemsPerPage, 0.7) : []);
	}
	const priority = isContentKind(kind) ? 0.7 : 0.6;
	return slugs.map((slug) => buildEntry(hrefOf({ kind, slug }), priority));
}

// 一覧のページには、その種類の公開済みのものがすべて並ぶので、件数は slug の数と同じ
async function entriesOf(kind: Kind, itemsPerPage: number): Promise<MetadataRoute.Sitemap> {
	const slugs = await repositories[kind].allSlugs();
	const index = isContentKind(kind) ? buildPageEntries(indexHref(kind), slugs.length, itemsPerPage, 0.7) : [];
	return [...index, ...await detailEntries(kind, slugs, itemsPerPage)];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const data = await repositories.siteSettings.get();
	const entries = await Promise.all(kinds.map((kind) => entriesOf(kind, data.itemsPerPage)));
	return [buildEntry("/", 1, "daily"), ...entries.flat()];
}
