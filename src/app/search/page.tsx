import { Suspense } from "react";
import ItemList from "@/components/ItemList";
import SearchForm from "@/components/SearchForm";
import { repositories } from "@/lib/data/repositories";
import type { SearchQuery } from "@/lib/model/repository";
import { parseSearchQuery } from "@/lib/site/params";
import { searchHref } from "@/lib/site/href";

// 並びはサーバーで決める（ブラウザとで照合の規則が違うと、描画が食い違う）
const byName = new Intl.Collator("ja");

const hasCondition = ({ text, kinds, tags }: SearchQuery): boolean => text !== "" || kinds.length > 0 || tags.length > 0;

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
  const tags = (await repositories.tag.all()).toSorted((a, b) => byName.compare(a.name, b.name));
  if (!hasCondition(query)) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">{headingOf(query)}</h1>
        <SearchForm query={query} tags={tags} />
        <p className="my-4">検索語を入力するか、種類かタグを選んでください。</p>
      </div>
    );
  }
  const data = await repositories.siteSettings.get();
  const { items, total } = await repositories.search.search(query, { page, size: data.itemsPerPage });
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{headingOf(query)}</h1>
      <SearchForm query={query} tags={tags} />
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
