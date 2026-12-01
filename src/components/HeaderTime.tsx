import { MdAccessTime } from "react-icons/md";
import { MdUpdate } from "react-icons/md";
import { FaRegHourglass, FaRulerHorizontal, FaScrewdriverWrench } from "react-icons/fa6";
import { cacheLife, cacheTag } from "next/cache";
import { CALENDAR } from "@/lib/config";
import type { Addressable, Digest, WorkBase } from "@/lib/model/types";
import { documentTag } from "@/lib/data/cacheTags";

interface HeaderTimeProps {
  item: Addressable & WorkBase & Digest;
  updatedAt?: Date;
  className?: string;
}

// 文書と同じタグで作り直されるので、ページの内容が作られた時刻になる
async function BuiltAt({ item }: { item: Addressable }) {
  "use cache";
  cacheLife("days");
  cacheTag(documentTag(item));
  const builtAt = new Date();
  return (
    <span className="flex flex-row gap-1 tooltip" data-tip="Built">
      <FaScrewdriverWrench className="my-auto" />
      <time dateTime={builtAt.toISOString()}>
        {CALENDAR.dateTime(builtAt)}
      </time>
    </span>
  );
}

export default function HeaderTime({ item, updatedAt, className }: HeaderTimeProps) {
  return (
      <div className={`text-base-content/70 space-y-2 ${className}`}>
      <div className="flex flex-row flex-wrap gap-2 justify-end">
        <span className="flex flex-row gap-1 tooltip" data-tip="Length">
          <FaRulerHorizontal className="my-auto" />
          {item.length}文字
        </span>
        <span className="flex flex-row gap-1 tooltip" data-tip="Reading Time">
          <FaRegHourglass className="my-auto" />
          {item.readingMinutes}分で読めます
        </span>
      </div>
      <div className="flex flex-row flex-wrap gap-2 justify-end">
        <span className="flex flex-row gap-1 tooltip" data-tip="Published">
          <MdAccessTime className="my-auto" />
          <time dateTime={item.createdAt.toISOString()}>{CALENDAR.date(item.createdAt)}</time>
        </span>
      {
        updatedAt && <span className="flex flex-row gap-1 tooltip" data-tip="Updated">
          <MdUpdate className="my-auto" />
          <time dateTime={updatedAt.toISOString()}>{CALENDAR.date(updatedAt)}</time>
        </span>
      }
        <BuiltAt item={{ kind: item.kind, slug: item.slug }} />
      </div>
    </div>
  );
}