"use client";

import Form from "next/form";
import { useTopLoader } from "nextjs-toploader";
import { MdSearch } from "react-icons/md";
import { contentKinds, type Tag } from "@/lib/model/types";
import { kindLabels } from "@/lib/site/labels";
import { defaultSortOf, type SearchConditions } from "@/lib/site/search";
import {
  searchHref,
  searchKindParam,
  searchPath,
  searchQueryParam,
  searchSinceParam,
  searchSortParam,
  searchTagParam,
  searchUntilParam,
} from "@/lib/site/href";

export default function SearchForm({ conditions, tags }: { conditions: SearchConditions; tags: Tag[] }) {
  const loader = useTopLoader();
  // 絞り込みは選んだときに反映する。JavaScript がなければ検索ボタンで送る
  const submitOnChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => e.currentTarget.form?.requestSubmit();
  return (
    <Form
      // 別の条件に移ったときに、前の入力が残らないようにする
      key={searchHref(conditions, 1)}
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
          defaultValue={conditions.text}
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
                  defaultChecked={conditions.kinds.includes(kind)}
                  onChange={submitOnChange}
                  className="checkbox checkbox-sm"
                />
                {kindLabels[kind]}
              </label>
            ))
          }
        </div>
      </fieldset>
      <details open={conditions.tags.length > 0}>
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
                  defaultChecked={conditions.tags.includes(tag.slug)}
                  onChange={submitOnChange}
                  className="checkbox checkbox-sm"
                />
                {tag.name}
              </label>
            ))
          }
        </fieldset>
      </details>
      <div className="flex flex-wrap items-end gap-4">
        {/* 日付の欄は入力の途中でも変わったと通知されるので、選んだときには送らない */}
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="text-sm mb-2">作成日</legend>
          <input type="date" name={searchSinceParam} defaultValue={conditions.since ?? ""} aria-label="開始日" className="input input-sm w-auto" />
          <span aria-hidden="true">〜</span>
          <input type="date" name={searchUntilParam} defaultValue={conditions.until ?? ""} aria-label="終了日" className="input input-sm w-auto" />
        </fieldset>
        <label className="flex flex-col gap-2 text-sm">
          並び順
          <select
            name={searchSortParam}
            defaultValue={conditions.sort === defaultSortOf(conditions.text) ? "" : conditions.sort}
            onChange={submitOnChange}
            className="select select-sm w-auto"
          >
            {/* 空は検索語に応じた既定の順。検索語を入れ直したときに、前の既定の順が残らないようにする */}
            <option value="">{conditions.text ? "関連度順" : "新しい順"}</option>
            {conditions.text && <option value="newest">新しい順</option>}
            <option value="oldest">古い順</option>
          </select>
        </label>
      </div>
    </Form>
  );
}
