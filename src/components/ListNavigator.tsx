"use client";

import Link from "@/components/Link";
import type { ListNavigation } from "@/lib/site/navigation";
import { listParam } from "@/lib/site/href";
import { useSearchParams } from "next/navigation";
import { useId } from "react";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";
import { truncate } from "@/lib/model/excerpt";

// 項目を含むリストすべての前後をページに埋め込んでおき、どのリストの中で見ているかはブラウザでクエリから選ぶ（ページを静的に保つため）
export default function ListNavigator({ navigations }: { navigations: ListNavigation[] }) {
  const listSlug = useSearchParams().get(listParam);
  const headingId = useId();
  const navigation = navigations.find((n) => n.slug === listSlug);
  if (!navigation) {
    return null;
  }
  const { title, href, prev, next } = navigation;

  return (
    <nav aria-labelledby={headingId}>
      <h2 id={headingId} className="text-sm text-center text-base-content">
        <Link href={href} className="link link-hover inline-block py-1">
          {title}
        </Link>
      </h2>
      <div className="join flex justify-center flex-wrap">
        {
          prev ? <Link
            className="join-item btn flex-1 flex-nowrap"
            href={prev.href}
          >
            <MdNavigateBefore size={24} />
            <span className="flex-1">{truncate(prev.title, 20)}</span>
          </Link>
          :
          <button className="join-item invisible flex-1 flex-nowrap" />
        }
        {
          next ? <Link
          className="join-item btn flex-1 flex-nowrap"
          href={next.href}
        >
          <span className="flex-1">{truncate(next.title, 20)}</span>
          <MdNavigateNext size={24} />
        </Link>
        :
        <button className="join-item invisible flex-1 flex-nowrap" />
        }
      </div>
    </nav>
  );
}
