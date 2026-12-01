"use client";

import Form from "next/form";
import { useTopLoader } from "nextjs-toploader";
import { MdSearch } from "react-icons/md";
import { searchPath, searchQueryParam } from "@/lib/site/href";

export default function SearchForm({ q }: { q?: string }) {
  const loader = useTopLoader();
  return (
    // Form の遷移はリンクのクリックではないので、プログレスバーが自動では始まらない
    <Form action={searchPath} onSubmit={() => loader.start()} role="search" className="flex gap-2">
      <input
        // 別の検索に移ったときに、前の入力が残らないようにする
        key={q}
        type="search"
        name={searchQueryParam}
        defaultValue={q}
        aria-label="検索語"
        className="input grow"
      />
      <button type="submit" className="btn" aria-label="検索">
        <MdSearch size={20} />
      </button>
    </Form>
  );
}
