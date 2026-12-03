import Link from "@/components/Link";
import { hrefOf } from "@/lib/site/href";
import { Tag } from "@/lib/model/types";

export default function TagList({ tags, className = "" }:{ tags: Tag[], className?: string }) {
  if (tags.length === 0) {
    return null;
  }
  return (
    <ul className={`flex gap-2 flex-wrap ${className} relative z-10`}>
    {
      tags.map((tag) => (
        <li key={tag.slug} className="inline">
          <Link href={hrefOf(tag)} className="badge badge-neutral link link-hover">
            # {tag.name}
          </Link>
        </li>
      ))
    }
    </ul>
  );
}