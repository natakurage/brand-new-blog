import { expect, test } from "vitest";
import { createCalendar } from "./date";

test("年は指定したタイムゾーンで数える", () => {
  const instant = new Date("2025-12-31T15:00:00Z");
  expect(createCalendar({ locale: "ja-JP", timeZone: "Asia/Tokyo" }).year(instant)).toBe(2026);
  expect(createCalendar({ locale: "ja-JP", timeZone: "UTC" }).year(instant)).toBe(2025);
});

test("日付はタイムゾーンでの日付にする", () => {
  const instant = new Date("2025-12-31T15:00:00Z");
  expect(createCalendar({ locale: "ja-JP", timeZone: "Asia/Tokyo" }).isoDate(instant)).toBe("2026-01-01");
  expect(createCalendar({ locale: "ja-JP", timeZone: "UTC" }).isoDate(instant)).toBe("2025-12-31");
});

test("日付の始まりは、タイムゾーンでのその日の 0 時", () => {
  expect(createCalendar({ locale: "ja-JP", timeZone: "Asia/Tokyo" }).startOfDay("2026-01-01")).toEqual(new Date("2025-12-31T15:00:00Z"));
  const newYork = createCalendar({ locale: "en-US", timeZone: "America/New_York" });
  expect(newYork.startOfDay("2025-01-15")).toEqual(new Date("2025-01-15T05:00:00Z"));
  expect(newYork.startOfDay("2025-07-15")).toEqual(new Date("2025-07-15T04:00:00Z"));
  // 夏時間に入る日（2:00 が 3:00 になる）の 0 時は、まだ冬時間
  expect(newYork.startOfDay("2025-03-09")).toEqual(new Date("2025-03-09T05:00:00Z"));
});

test("形の違う日付や、暦にない日付は null", () => {
  const calendar = createCalendar({ locale: "ja-JP", timeZone: "Asia/Tokyo" });
  for (const value of ["2025-02-30", "2025-13-01", "2025-1-1", "20250101", ""]) {
    expect(calendar.startOfDay(value), value).toBeNull();
  }
});
