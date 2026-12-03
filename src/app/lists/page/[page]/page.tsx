import ItemList from "@/components/list/ItemList";
import { parseParams, PageParams } from "@/lib/site/params";
import { repositories } from "@/lib/data/repositories";
import { indexHref, pageHref } from "@/lib/site/href";
import { pageMetadata } from "@/lib/site/metadata";
import { hasPage } from "@/lib/site/pagination";
import { notFound } from "next/navigation";

export const ensureStatic = "navigation";
export const instant = false;

export async function generateMetadata(props: PageProps<"/lists/page/[page]">) {
  const params = parseParams(PageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const title = "記事リスト一覧 - " + data.siteName + (params.page === 1 ? "" : `: Page ${params.page}`);
  return { title, ...pageMetadata(data, pageHref(indexHref("postList"), params.page)) };
}

export function generateStaticParams() {
  return [{ page: "1" }];
}

export default async function ListsPage(props: PageProps<"/lists/page/[page]">) {
  const params = parseParams(PageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const pageNum = params.page;
  const request = { page: pageNum, size: data.itemsPerPage };
  const { items, total } = await repositories.postList.list(request);
  if (!hasPage(total, request)) {
    notFound();
  }
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">記事リスト一覧</h1>
      <ItemList hrefFor={(n) => pageHref(indexHref("postList"), n)} items={items} total={total} page={pageNum} limit={data.itemsPerPage} emptyMessage="まだ記事リストがありません。" />
    </div>
  );
}