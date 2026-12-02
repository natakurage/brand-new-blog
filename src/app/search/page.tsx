import { Suspense } from "react";
import { notFound } from "next/navigation";
import ItemList from "@/components/ItemList";
import SearchForm from "@/components/SearchForm";
import { repositories } from "@/lib/data/repositories";
import { CALENDAR } from "@/lib/config";
import { parseSearchConditions } from "@/lib/site/params";
import { searchHref } from "@/lib/site/href";
import { hasCondition, toSearchQuery, type SearchConditions } from "@/lib/site/search";

// 並びはサーバーで決める（ブラウザとで照合の規則が違うと、描画が食い違う）
const byName = new Intl.Collator("ja");

const headingOf = (conditions: SearchConditions): string => {
  if (conditions.text) {
    return `“${conditions.text}”の検索結果`;
  }
  return hasCondition(conditions) ? "検索結果" : "検索";
};

const searchOf = async (searchParams: PageProps<"/search">["searchParams"]) => {
  const { conditions, page } = parseSearchConditions(await searchParams);
  const query = toSearchQuery(conditions, CALENDAR);
  if (!query) {
    notFound();
  }
  return { conditions, query, page };
};

export async function generateMetadata(props: PageProps<"/search">) {
  const { conditions } = await searchOf(props.searchParams);
  const data = await repositories.siteSettings.get();
  return {
    title: headingOf(conditions) + " - " + data.siteName,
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
  const { conditions, query, page } = await searchOf(props.searchParams);
  const tags = (await repositories.tag.all()).toSorted((a, b) => byName.compare(a.name, b.name));
  if (!hasCondition(conditions)) {
    return (
      <div className="space-y-4">
        <h1 className="text-3xl font-bold">{headingOf(conditions)}</h1>
        <SearchForm conditions={conditions} tags={tags} />
        <p className="my-4">検索語を入力するか、種類・タグ・作成日のどれかを選んでください。</p>
      </div>
    );
  }
  const data = await repositories.siteSettings.get();
  const { items, total } = await repositories.search.search(query, { page, size: data.itemsPerPage });
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-bold">{headingOf(conditions)}</h1>
      <SearchForm conditions={conditions} tags={tags} />
      {
        items.length === 0
          ? <p className="my-4">条件に合うものが見つかりません。</p>
          : <ItemList
              hrefFor={(n) => searchHref(conditions, n)}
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
