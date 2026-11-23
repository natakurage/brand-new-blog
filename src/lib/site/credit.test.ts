import { describe, expect, test } from "vitest";
import { creditTextOf } from "./credit";
import { createCalendar } from "./date";
import { song } from "@/lib/model/fixtures";

const calendar = createCalendar({ locale: "ja-JP", timeZone: "Asia/Tokyo" });

describe("creditTextOf", () => {
  test("クレジットの行は分解せず、そのまま並べる", () => {
    const text = creditTextOf(
      { ...song("s"), artist: ["A", "B"], credit: ["作曲:C", "作曲:D", "MV:https://example.com/mv", "Special Thanks"], content: "" },
      { author: "著者", origin: "https://example.com", calendar },
    );
    expect(text).toBe([
      "- タイトル: 曲 s",
      "- アーティスト: A, B",
      "- 作曲:C",
      "- 作曲:D",
      "- MV:https://example.com/mv",
      "- Special Thanks",
      "- 作成年: 1970",
      "- URL: https://example.com/songs/s",
      "- ライセンス: 不明なライセンス",
    ].join("\n"));
  });
});
