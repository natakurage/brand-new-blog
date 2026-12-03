import ItemList from "@/components/list/ItemList";
import { repositories } from "@/lib/data/repositories";
import StructuredData from "@/components/StructuredData";
import type { WebSite, WithContext } from "schema-dts";
import { ORIGIN } from "@/lib/config";
import { indexHref, pageHref, searchPath, searchQueryParam, siteOgImagePath } from "@/lib/site/href";
import { pageMetadata } from "@/lib/site/metadata";

export async function generateMetadata() {
  const data = await repositories.siteSettings.get();
  return {
    title: data.siteName,
    ...pageMetadata(data, "/"),
  };
}

async function JsonLD() {
  const data = await repositories.siteSettings.get();
  const jsonLd: WithContext<WebSite> = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: data.siteName,
    url: ORIGIN,
    description: data.description,
    image: new URL(siteOgImagePath, ORIGIN).href,
    potentialAction: {
      "@type": "SearchAction",
      target: new URL(`${searchPath}?${searchQueryParam}={search_term_string}`, ORIGIN).href,
      // @ts-expect-error: 'query-input' is not in the schema-dts types but required by schema.org
      "query-input": "required name=search_term_string"
    },
  };

  return (
    <StructuredData data={jsonLd} />
  );
}

export default async function Home() {
  const pageNum = 1;
  const data = await repositories.siteSettings.get();
  const { items: posts, total } = await repositories.article.list(
    { page: { page: pageNum, size: data.itemsPerPage } },
  );
  return (
    <>
      <JsonLD />
      {/* サイト名はナビバーに見えているので、h1 は読み上げだけに出す */}
      <h1 className="sr-only">{data.siteName}</h1>
      <ItemList hrefFor={(n) => pageHref(indexHref("article"), n)} items={posts} page={pageNum} total={total} limit={data.itemsPerPage} showCount={false} showExporter={false} emptyMessage="まだ記事がありません。" />
    </>
  );
}
