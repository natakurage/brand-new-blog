import ItemList from "@/components/ItemList";
import { parseParams, SlugPageParams } from "@/lib/site/params";
import ContentWarning from "@/components/ContentWarning";
import { repositories } from "@/lib/data/repositories";
import { notFound } from "next/navigation";
import { hrefOf, pageHref } from "@/lib/site/href";
import { hasPage } from "@/lib/site/pagination";
import { pageMetadata } from "@/lib/site/metadata";

export const ensureStatic = "navigation";
export const instant = false;

export async function generateMetadata(props: PageProps<"/tags/[slug]/page/[page]">) {
  const params = parseParams(SlugPageParams, await props.params);
  const { slug, page } = params;
  const tag = await repositories.tag.findBySlug(slug);
  if (!tag) {
    notFound();
  }
  const data = await repositories.siteSettings.get();
  const title = `タグ #${tag.name} がつけられたページ` + " - " + data.siteName + (page === 1 ? "" : `: Page ${page}`);
  return { title, ...pageMetadata(data, pageHref(hrefOf(tag), page)) };
}

export async function generateStaticParams() {
  const slugs = await repositories.tag.allSlugs();
  return slugs.map((slug) => ({ slug, page: "1" }));
}

export default async function TagPage(props: PageProps<"/tags/[slug]/page/[page]">) {
  const params = parseParams(SlugPageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const { slug, page } = params;
  const pageNum = page;
  const tag = await repositories.tag.findBySlug(slug);
  if (!tag) {
    notFound();
  }
  const request = { page: pageNum, size: data.itemsPerPage };
  const { items, total } = await repositories.tag.tagged(tag.slug, request);
  if (!hasPage(total, request)) {
    notFound();
  }
  return (
    <div className="space-y-4">
      { tag.contentWarning && <ContentWarning warningContent={tag.contentWarning} /> }
      <h1 className="text-3xl font-bold">タグ #{tag.name} がつけられたページ</h1>
      {
        items.length === 0
          ? <p className="my-4">このタグがつけられたページはありません。</p>
          : <ItemList hrefFor={(n) => pageHref(hrefOf(tag), n)} items={items} total={total} page={pageNum} limit={data.itemsPerPage} showKind
            allItems={await repositories.tag.taggedAddresses(tag.slug)} />
      }
    </div>
  );
}