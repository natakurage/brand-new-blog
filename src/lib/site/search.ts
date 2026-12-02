import type { SearchQuery, SearchSort } from "@/lib/model/repository";
import type { Calendar } from "./date";

export const searchSorts: SearchSort[] = ["relevance", "newest", "oldest"];

// URL とフォームで扱う検索条件。期間は暦の日付（両端の日を含む）で持つ
export type SearchConditions = Omit<SearchQuery, "createdFrom" | "createdBefore"> & {
  since: string | null;
  until: string | null;
};

export const defaultSortOf = (text: string): SearchSort => (text ? "relevance" : "newest");

// 並び順は絞り込みではないので、条件に数えない
export const hasCondition = ({ text, kinds, tags, since, until }: SearchConditions): boolean =>
  text !== "" || kinds.length > 0 || tags.length > 0 || since !== null || until !== null;

const nextDate = (isoDate: string): string => {
  const [year, month, day] = isoDate.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + 1)).toISOString().slice(0, 10);
};

// 暦にない日付があれば null
export const toSearchQuery = ({ since, until, ...rest }: SearchConditions, calendar: Calendar): SearchQuery | null => {
  if ([since, until].some((date) => date !== null && calendar.startOfDay(date) === null)) {
    return null;
  }
  return {
    ...rest,
    createdFrom: since === null ? null : calendar.startOfDay(since),
    createdBefore: until === null ? null : calendar.startOfDay(nextDate(until)),
  };
};
