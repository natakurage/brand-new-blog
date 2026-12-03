"use client";

import Link from "@/components/Link";
import type { ListNavigation } from "@/lib/site/navigation";
import { listParam, verticalHref } from "@/lib/site/href";
import { useSearchParams } from "next/navigation";
import { useId } from "react";
import { MdNavigateBefore, MdNavigateNext } from "react-icons/md";

type Placement = "toolbar" | "end";

// 縦書きビューアーの中に置く。開いたときにだけ描かれるので、作り置きのときに useSearchParams は呼ばれない
export default function VerticalListNavigator({ navigations, placement }: { navigations: ListNavigation[]; placement: Placement }) {
  const listSlug = useSearchParams().get(listParam);
  const headingId = useId();
  const navigation = navigations.find((n) => n.slug === listSlug);
  if (!navigation) {
    return null;
  }
  const { title, href, prev, next } = navigation;

  // 縦書きでは左へ読み進めるので、次を左に置く
  if (placement === "toolbar") {
    return (
      <div className="join hidden shrink-0 sm:flex" role="group" aria-label={title}>
        {
          next && (
            <Link href={verticalHref(next.href)} className="join-item btn btn-sm btn-square" aria-label={`次：${next.title}`} title={`次：${next.title}`}>
              <MdNavigateBefore size={20} />
            </Link>
          )
        }
        {
          prev && (
            <Link href={verticalHref(prev.href)} className="join-item btn btn-sm btn-square" aria-label={`前：${prev.title}`} title={`前：${prev.title}`}>
              <MdNavigateNext size={20} />
            </Link>
          )
        }
      </div>
    );
  }

  return (
    <nav aria-labelledby={headingId} className="my-16 max-h-[40em] space-y-6 text-lg">
      <h2 id={headingId} className="font-bold">
        <Link href={href} className="link link-hover">{title}</Link>
      </h2>
      {
        next && (
          <p>
            次へ　<Link href={verticalHref(next.href)} className="link link-hover text-primary-text">{next.title}</Link>
          </p>
        )
      }
      {
        prev && (
          <p>
            前へ　<Link href={verticalHref(prev.href)} className="link link-hover text-primary-text">{prev.title}</Link>
          </p>
        )
      }
    </nav>
  );
}
