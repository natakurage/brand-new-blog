import * as v from "valibot";
import { parseParams, SlugParam } from "@/lib/site/params";
import { notFound } from "next/navigation";
import { isPreview } from "@/lib/data/preview";
import { repositories } from "@/lib/data/repositories";
import { CALENDAR, ORIGIN } from "@/lib/config";
import { itemKinds } from "@/lib/model/types";
import { absoluteUrlOf, rawFormats, type RawFormat } from "@/lib/site/href";
import { rawTextOf } from "@/lib/site/rawText";

const RawParams = v.strictObject({
  kind: v.pipe(v.string(), v.picklist(itemKinds)),
  slug: SlugParam,
  format: v.pipe(v.string(), v.picklist(rawFormats)),
});

const contentTypes: Record<RawFormat, string> = {
  md: "text/markdown; charset=utf-8",
  txt: "text/plain; charset=utf-8",
};

export async function generateStaticParams() {
  const slugsByKind = await Promise.all(itemKinds.map(async (kind) => ({ kind, slugs: await repositories[kind].allSlugs() })));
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
    repositories[kind].findBySlug(slug),
    isPreview(),
  ]);

  if (!item) {
    notFound();
  }

  const text = rawTextOf(item, format, { author: data.author, origin: ORIGIN, calendar: CALENDAR, preview });
  // HTML でないので <link rel="canonical"> を書けない。元のページが正規の URL であることを HTTP のヘッダーで伝える
  const headers = { "Content-Type": contentTypes[format], Link: `<${absoluteUrlOf(item, ORIGIN)}>; rel="canonical"` };
  return new Response(text, { status: 200, headers });
}
