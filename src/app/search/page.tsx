import { Suspense } from "react";
import ItemList from "@/components/ItemList";
import SearchForm from "@/components/SearchForm";
import { repositories } from "@/lib/data/repositories";
import type { SearchQuery } from "@/lib/model/repository";
import { parseSearchQuery } from "@/lib/site/params";
import { searchHref } from "@/lib/site/href";

const hasCondition = ({ text, kinds }: SearchQuery): boolean => text !== "" || kinds.length > 0;

const headingOf = (query: SearchQuery): string => {
  if (query.text) {
    return `“${query.text}”の検索結果`;
  }
  return hasCondition(query) ? "検索結果" : "検索";
};

export async function generateMetadata(props: PageProps<"/search">) {
  const { query } = parseSearchQuery(await props.searchParams);
  const data = await repositories.siteSettings.get();
  return {
    title: headingOf(query) + " - " + data.siteName,
    robots: {
      index: false
    }
  };
}

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <Suspense fallback={<SearchFallback />}>
      <SearchResults searchParams={props.searchParams} />
    </Suspense>
  );
}

function SearchFallback() {
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">検索</h1>
      <p className="my-4">検索中…</p>
    </div>
  );
}

async function SearchResults(props: Pick<PageProps<"/search">, "searchParams">) {
  const { query, page } = parseSearchQuery(await props.searchParams);
  if (!hasCondition(query)) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">{headingOf(query)}</h1>
        <SearchForm query={query} />
        <p className="my-4">検索語を入力するか、種類を選んでください。</p>
      </div>
    );
  }
  const data = await repositories.siteSettings.get();
  const { items, total } = await repositories.search.search(query, { page, size: data.itemsPerPage });
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{headingOf(query)}</h1>
      <SearchForm query={query} />
      {
        items.length === 0
          ? <p className="my-4">条件に合うものが見つかりません。</p>
          : <ItemList
              hrefFor={(n) => searchHref(query, n)}
              items={items}
              total={total}
              page={page}
              limit={data.itemsPerPage}
              showKind
              allItems={await repositories.search.addresses(query)}
            />
      }
    </div>
  );
}
