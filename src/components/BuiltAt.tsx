import { FaScrewdriverWrench } from "react-icons/fa6";
import { cacheLife, cacheTag } from "next/cache";
import { CALENDAR } from "@/lib/config";
import type { Addressable } from "@/lib/model/types";
import { documentTag } from "@/lib/data/cacheTags";

// 文書と同じタグで作り直されるので、ページの内容が作られた時刻になる
export default async function BuiltAt({ kind, slug }: Addressable) {
  "use cache";
  cacheLife("days");
  cacheTag(documentTag({ kind, slug }));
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
