"use client";

import Form from "next/form";
import { useTopLoader } from "nextjs-toploader";
import { MdSearch } from "react-icons/md";
import type { SearchQuery } from "@/lib/model/repository";
import { contentKinds, type Tag } from "@/lib/model/types";
import { kindLabels } from "@/lib/site/labels";
import { searchHref, searchKindParam, searchPath, searchQueryParam, searchTagParam } from "@/lib/site/href";

export default function SearchForm({ query, tags }: { query: SearchQuery; tags: Tag[] }) {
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
      <details open={query.tags.length > 0}>
        <summary className="text-sm cursor-pointer">タグ</summary>
        <fieldset className="flex flex-wrap gap-x-4 gap-y-2 mt-2">
          <legend className="sr-only">タグ</legend>
          {
            tags.map((tag) => (
              <label key={tag.slug} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name={searchTagParam}
                  value={tag.slug}
                  defaultChecked={query.tags.includes(tag.slug)}
                  onChange={submitOnChange}
                  className="checkbox checkbox-sm"
                />
                {tag.name}
              </label>
            ))
          }
        </fieldset>
      </details>
    </Form>
  );
}
