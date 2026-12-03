import { MdAccessTime } from "react-icons/md";
import { MdUpdate } from "react-icons/md";
import { FaRegHourglass, FaRulerHorizontal } from "react-icons/fa6";
import { CALENDAR } from "@/lib/config";
import type { Addressable, Digest, WorkBase } from "@/lib/model/types";
import { metaLabels } from "@/lib/site/labels";
import BuiltAt from "./BuiltAt";

interface HeaderTimeProps {
  item: Addressable & WorkBase & Digest;
  updatedAt?: Date;
  className?: string;
}

export default function HeaderTime({ item, updatedAt, className = "" }: HeaderTimeProps) {
  return (
      <div className={`text-base-content/70 space-y-2 ${className}`}>
      <div className="flex flex-row flex-wrap gap-2 justify-end">
        <span className="flex flex-row gap-1 tooltip" data-tip={metaLabels.length}>
          <FaRulerHorizontal className="my-auto" />
          {item.length}文字
        </span>
        <span className="flex flex-row gap-1 tooltip" data-tip={metaLabels.readingTime}>
          <FaRegHourglass className="my-auto" />
          {item.readingMinutes}分で読めます
        </span>
      </div>
      <div className="flex flex-row flex-wrap gap-2 justify-end">
        <span className="flex flex-row gap-1 tooltip" data-tip={metaLabels.published}>
          <MdAccessTime className="my-auto" />
          <time dateTime={item.createdAt.toISOString()}>{CALENDAR.date(item.createdAt)}</time>
        </span>
      {
        updatedAt && <span className="flex flex-row gap-1 tooltip" data-tip={metaLabels.updated}>
          <MdUpdate className="my-auto" />
          <time dateTime={updatedAt.toISOString()}>{CALENDAR.date(updatedAt)}</time>
        </span>
      }
        <BuiltAt kind={item.kind} slug={item.slug} />
      </div>
    </div>
  );
}