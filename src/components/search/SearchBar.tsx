"use client";

import Form from "next/form";
import { useTopLoader } from "nextjs-toploader";
import { MdSearch } from "react-icons/md";
import { searchPath, searchQueryParam } from "@/lib/site/href";

export default function SearchBar({ onSubmit }: { onSubmit?: () => void }) {
  const loader = useTopLoader();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    const query = new FormData(e.currentTarget).get(searchQueryParam);
    if (typeof query !== "string" || !query.trim()) {
      e.preventDefault();
      return;
    }
    // Form の遷移はリンクのクリックではないので、プログレスバーが自動では始まらない
    loader.start();
    onSubmit?.();
  };

  return (
    <Form action={searchPath} onSubmit={handleSubmit} className="flex">
      <label className="input w-full flex items-center gap-2">
        <input
          type="text"
          name={searchQueryParam}
          aria-label="サイト内を検索"
          className="grow w-full overflow-x-auto"
          placeholder="Search"
        />
        <MdSearch />
      </label>
    </Form>
  );
}
