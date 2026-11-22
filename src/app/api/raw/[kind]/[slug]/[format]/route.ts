import * as v from "valibot";
import { parseParams, SlugParam } from "@/lib/site/params";
import { notFound } from "next/navigation";
import { isPreview } from "@/lib/data/preview";
import { repositories } from "@/lib/data/repositories";
import { CALENDAR, ORIGIN } from "@/lib/config";
import type { BlogPost, Song } from "@/lib/model/types";
import { rawFormats, rawKinds, type RawFormat, type RawKind } from "@/lib/site/href";
import { rawTextOf } from "@/lib/site/rawText";

const RawParams = v.strictObject({
  kind: v.pipe(v.string(), v.picklist(rawKinds)),
  slug: SlugParam,
  format: v.pipe(v.string(), v.picklist(rawFormats)),
});

const contentTypes: Record<RawFormat, string> = {
  md: "text/markdown; charset=utf-8",
  txt: "text/plain; charset=utf-8",
};

const allSlugs = (kind: RawKind): Promise<string[]> => {
  switch (kind) {
    case "article":
      return repositories.articles.allSlugs();
    case "song":
      return repositories.songs.allSlugs();
    default:
      return kind satisfies never;
  }
};

const find = (kind: RawKind, slug: string): Promise<BlogPost | Song | null> => {
  switch (kind) {
    case "article":
      return repositories.articles.findBySlug(slug);
    case "song":
      return repositories.songs.findBySlug(slug);
    default:
      return kind satisfies never;
  }
};

export async function generateStaticParams() {
  const slugsByKind = await Promise.all(rawKinds.map(async (kind) => ({ kind, slugs: await allSlugs(kind) })));
  return slugsByKind.flatMap(({ kind, slugs }) =>
    slugs.flatMap((slug) => rawFormats.map((format) => ({ kind, slug, format })))
  );
}

export async function GET(
  _request: Request,
  props: RouteContext<"/api/raw/[kind]/[slug]/[format]">
) {
  const { kind, slug, format } = parseParams(RawParams, await props.params);

  const [data, item, preview] = await Promise.all([
    repositories.siteSettings.get(),
    find(kind, slug),
    isPreview(),
  ]);

  if (!item) {
    notFound();
  }

  const text = rawTextOf(item, format, { author: data.author, origin: ORIGIN, calendar: CALENDAR, preview });
  return new Response(text, { status: 200, headers: { "Content-Type": contentTypes[format] } });
}
