import { cache } from "react";
import { parseParams, SlugPageParams } from "@/lib/site/params";
import ItemList from "@/components/list/ItemList";
import { repositories } from "@/lib/data/repositories";
import { notFound } from "next/navigation";
import { hrefOf, pageHref } from "@/lib/site/href";
import BuiltAt from "@/components/work/BuiltAt";
import { hasPage, pageOf } from "@/lib/site/pagination";
import { pageMetadata } from "@/lib/site/metadata";
import { describe } from "@/lib/model/excerpt";
export const ensureStatic = "navigation";
export const instant = false;

const getList = cache((slug: string) => (
  repositories.postList.findBySlug(slug)
));

export async function generateMetadata(props: PageProps<"/lists/[slug]/page/[page]">) {
  const params = parseParams(SlugPageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const { slug } = params;
  const list = await getList(slug);
  if (!list) { 
    notFound();
  }
  const title = `記事リスト “${list.title}” - ${data.siteName}` + (params.page === 1 ? "" : `: Page ${params.page}`);
  const description = describe(list) || data.description;
  return {
    title,
    description,
    ...pageMetadata(data, pageHref(hrefOf(list), params.page), { description }),
  };
}

export async function generateStaticParams() {
  const slugs = await repositories.postList.allSlugs();
  return slugs.map((slug) => ({ slug, page: "1" }));
}

export default async function ListsPage(props: PageProps<"/lists/[slug]/page/[page]">) {
  const params = parseParams(SlugPageParams, await props.params);
  const { slug, page } = params;
  const data = await repositories.siteSettings.get();
  const pageNum = page;
  const list = await getList(slug);
  if (!list) { 
    notFound();
  }
  const request = { page: pageNum, size: data.itemsPerPage };
  const items = list.displayReversed ? list.items.toReversed() : list.items;
  const { items: posts, total } = pageOf(items, request);
  if (!hasPage(total, request)) {
    notFound();
  }
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">記事リスト &ldquo;{list.title}&rdquo;</h1>
      {list.description && <p className="text-sm">{list.description}</p>}
      <div className="flex justify-end text-sm text-base-content/70">
        <BuiltAt kind={list.kind} slug={list.slug} />
      </div>
      <ItemList
        hrefFor={(n) => pageHref(hrefOf(list), n)}
        items={posts}
        total={total}
        page={pageNum}
        limit={data.itemsPerPage}
        context={list}
        allItems={items}
        emptyMessage="このリストにはまだ記事がありません。"
      />
    </div>
  );
}
