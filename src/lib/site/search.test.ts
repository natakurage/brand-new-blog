import { describe, expect, test } from "vitest";
import { createCalendar } from "./date";
import { hasCondition, toSearchQuery, type SearchConditions } from "./search";

const calendar = createCalendar({ locale: "ja-JP", timeZone: "Asia/Tokyo" });
const conditions = (overrides: Partial<SearchConditions>): SearchConditions => ({
  text: "", kinds: [], tags: [], since: null, until: null, sort: "newest", ...overrides,
});

describe("toSearchQuery", () => {
  test("期間は開始日の 0 時から、終了日の翌日の 0 時の手前まで", () => {
    expect(toSearchQuery(conditions({ since: "2025-01-01", until: "2025-12-31" }), calendar)).toMatchObject({
      createdFrom: new Date("2024-12-31T15:00:00Z"),
      createdBefore: new Date("2025-12-31T15:00:00Z"),
    });
  });

  test("月末や年末をまたぐ翌日も正しく求める", () => {
    expect(toSearchQuery(conditions({ until: "2024-02-29" }), calendar)?.createdBefore).toEqual(new Date("2024-02-29T15:00:00Z"));
  });

  test("期間を指定しなければ null", () => {
    expect(toSearchQuery(conditions({}), calendar)).toMatchObject({ createdFrom: null, createdBefore: null });
  });

  test("暦にない日付があれば null", () => {
    expect(toSearchQuery(conditions({ since: "2025-02-30" }), calendar)).toBeNull();
    expect(toSearchQuery(conditions({ until: "2025-13-01" }), calendar)).toBeNull();
  });
});

describe("hasCondition", () => {
  test("並び順だけでは条件にならない", () => {
    expect(hasCondition(conditions({ sort: "oldest" }))).toBe(false);
    expect(hasCondition(conditions({ until: "2025-01-01" }))).toBe(true);
  });
});
