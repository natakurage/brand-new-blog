import ItemList from "@/components/list/ItemList";
import { parseParams, PageParams } from "@/lib/site/params";
import { repositories } from "@/lib/data/repositories";
import { indexHref, pageHref } from "@/lib/site/href";
import { pageMetadata } from "@/lib/site/metadata";
import { hasPage } from "@/lib/site/pagination";
import { notFound } from "next/navigation";

export const ensureStatic = "navigation";
export const instant = false;

export async function generateMetadata(props: PageProps<"/songs/page/[page]">) {
  const params = parseParams(PageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const title = "曲一覧 - " + data.siteName + (params.page === 1 ? "" : `: Page ${params.page}`);
  return { title, ...pageMetadata(data, pageHref(indexHref("song"), params.page)) };
}

export function generateStaticParams() {
  return [{ page: "1" }];
}

export default async function SongsPage(props: PageProps<"/songs/page/[page]">) {
  const params = parseParams(PageParams, await props.params);
  const data = await repositories.siteSettings.get();
  const pageNum = params.page;
  const request = { page: pageNum, size: data.itemsPerPage };
  const { items: songs, total } = await repositories.song.list(request);
  if (!hasPage(total, request)) {
    notFound();
  }
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">曲一覧</h1>
      <ItemList
        hrefFor={(n) => pageHref(indexHref("song"), n)}
        items={songs}
        page={pageNum}
        total={total}
        limit={data.itemsPerPage}
        allItems={await repositories.song.addresses()}
        emptyMessage="まだ曲がありません。"
      />
    </div>
  );
}
