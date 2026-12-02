"use client";

import Form from "next/form";
import { useTopLoader } from "nextjs-toploader";
import { MdSearch } from "react-icons/md";
import type { SearchQuery } from "@/lib/model/repository";
import { contentKinds } from "@/lib/model/types";
import { kindLabels } from "@/lib/site/labels";
import { searchHref, searchKindParam, searchPath, searchQueryParam } from "@/lib/site/href";

export default function SearchForm({ query }: { query: SearchQuery }) {
  const loader = useTopLoader();
  // 絞り込みは選んだときに反映する。JavaScript がなければ検索ボタンで送る
  const submitOnChange = (e: React.ChangeEvent<HTMLInputElement>) => e.currentTarget.form?.requestSubmit();
  return (
    <Form
      // 別の条件に移ったときに、前の入力が残らないようにする
      key={searchHref(query, 1)}
      action={searchPath}
      // Form の遷移はリンクのクリックではないので、プログレスバーが自動では始まらない
      onSubmit={() => loader.start()}
      role="search"
      className="space-y-3"
    >
      <div className="flex gap-2">
        <input
          type="search"
          name={searchQueryParam}
          defaultValue={query.text}
          aria-label="検索語"
          className="input grow"
        />
        <button type="submit" className="btn" aria-label="検索">
          <MdSearch size={20} />
        </button>
      </div>
      <fieldset>
        <legend className="text-sm mb-2">種類</legend>
        <div className="flex flex-wrap gap-x-4 gap-y-2">
          {
            contentKinds.map((kind) => (
              <label key={kind} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name={searchKindParam}
                  value={kind}
                  defaultChecked={query.kinds.includes(kind)}
                  onChange={submitOnChange}
                  className="checkbox checkbox-sm"
                />
                {kindLabels[kind]}
              </label>
            ))
          }
        </div>
      </fieldset>
    </Form>
  );
}
