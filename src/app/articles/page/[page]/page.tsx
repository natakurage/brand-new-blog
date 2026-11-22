import ItemList from "@/components/ItemList";
import { parseParams, PageParams } from "@/lib/site/params";
import { repositories } from "@/lib/data/repositories";
import { indexHref, pageHref } from "@/lib/site/href";
import { pageMetadata } from "@/lib/site/metadata";
import { hasPage } from "@/lib/site/pagination";
import { notFound } from "next/navigation";

// 完成したページを返す。作り置きにない URL は完成を待ってから返すので、存在しなければ 404 になる（待たないと、先に枠を 200 で送ってしまう）
export const ensureStatic = "navigation";
// params を Suspense の外で読むので、移動では枠を先に出さず完成を待つ（fallback を置いていないため、空の枠より前のページのまま待つほうがよい）
export const instant = false;

export async function generateMetadata(props: PageProps<"/articles/page/[page]">) {
  const params = parseParams(PageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const title = "記事一覧 - " + data.siteName + (params.page === 1 ? "" : `: Page ${params.page}`);
  return { title, ...pageMetadata(data, pageHref(indexHref("article"), params.page)) };
}

export function generateStaticParams() {
  return [{ page: "1" }];
}

export default async function ArticlesPage(props: PageProps<"/articles/page/[page]">) {
  const params = parseParams(PageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const pageNum = params.page;
  const request = { page: pageNum, size: data.itemsPerPage };
  const { items: posts, total } = await repositories.articles.list({ page: request });
  if (!hasPage(total, request)) {
    notFound();
  }
  return (
    <ItemList
      hrefFor={(n) => pageHref(indexHref("article"), n)}
      items={posts}
      page={pageNum}
      total={total}
      limit={data.itemsPerPage}
      allItems={await repositories.articles.addresses()}
    />
  );
}
