import Link from "@/components/Link";
import { MdAccessTime } from "react-icons/md";
import TagList from "@/components/work/TagList";
import { FaRegHourglass, FaRulerHorizontal } from "react-icons/fa6";
import { hasDigest, isWork, type ContentSummary } from "@/lib/model/types";
import { hrefIn, hrefOf } from "@/lib/site/href";
import { kindLabels, metaLabels } from "@/lib/site/labels";
import type { Addressable } from "@/lib/model/types";
import { CALENDAR } from "@/lib/config";
import { describe } from "@/lib/model/excerpt";

export default function ListItem(
  { item, context, showLength = true, showDate = true, showKind = false, headingLevel = 2 }:
  { item: ContentSummary; context?: Addressable; showLength?: boolean; showDate?: boolean; showKind?: boolean; headingLevel?: 2 | 3 }
) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const digest = hasDigest(item) ? item : undefined;
  const createdAt = isWork(item) ? item.createdAt : undefined;
  const summary = digest ? digest.excerpt : describe(item);
  return (
    <article className="relative p-4 shadow-lg hover:bg-base-content/20 hover:shadow-xl rounded-lg wrap-break-word">
      {showKind && <span className="badge badge-sm badge-outline mb-1">{kindLabels[item.kind]}</span>}
      <Heading className="text-xl font-bold">
        {/* 見出しの文字をリンクにし、押せる範囲を疑似要素でカード全体に広げる。タイトルを読み上げるのは1回だけになる */}
        <Link href={context ? hrefIn(item, context) : hrefOf(item)} className="after:absolute after:inset-0 after:z-1">
          {item.title}
        </Link>
      </Heading>
      {summary && <p>{summary}</p>}
      <TagList tags={item.tags} />
      {/* カード全体を覆うリンクより上に出して、ホバーで tooltip が出るようにする */}
      <div className="flex flex-row gap-4 mt-2 justify-end text-sm text-base-content/70">
      {
        showLength && digest && <div className="flex flex-row gap-1 tooltip z-10" data-tip={metaLabels.length}>
          <FaRulerHorizontal className="my-auto" />
          {digest.length}文字
        </div>
      }
      {
        showLength && digest && <div className="flex flex-row gap-1 tooltip z-10" data-tip={metaLabels.readingTime}>
          <FaRegHourglass className="my-auto" />
          {digest.readingMinutes}分
        </div>
      }
      {
        showDate && createdAt && <div className="flex flex-row gap-1 tooltip z-10" data-tip={metaLabels.published}>
          <MdAccessTime className="my-auto" />
          <time dateTime={createdAt.toISOString()}>{CALENDAR.date(createdAt)}</time>
        </div>
      }
      </div>
    </article>
  );
}
