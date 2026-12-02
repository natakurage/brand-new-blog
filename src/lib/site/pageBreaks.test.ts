import { describe, expect, test } from "vitest";
import { pageIndexAt, pageStarts } from "./pageBreaks";

const lines = (count: number) => Array.from({ length: count }, (_, i) => ({ start: i * 15, end: i * 15 + 10 }));

describe("pageStarts", () => {
  test("1ページに収まるなら1ページ", () => {
    expect(pageStarts(lines(3), 100)).toEqual([0]);
  });

  test("ページの端で切れる行から次のページを始める", () => {
    // 0〜100 には 0・15・…・75 の行が収まり、90〜100 の行は 100 を越えないので収まる
    expect(pageStarts(lines(10), 100)).toEqual([0, 105]);
    // 0〜50 では 45〜55 の行が切れる
    expect(pageStarts(lines(4), 50)).toEqual([0, 45]);
  });

  test("座標の小さな誤差では切れたとみなさない", () => {
    expect(pageStarts([{ start: 0, end: 10 }, { start: 40, end: 50.5 }], 50)).toEqual([0]);
  });

  test("1ページより大きい箱は、ページの大きさで切る", () => {
    expect(pageStarts([{ start: 0, end: 10 }, { start: 15, end: 200 }], 100)).toEqual([0, 15, 115]);
  });

  test("箱がなければ1ページ", () => {
    expect(pageStarts([], 100)).toEqual([0]);
  });
});

describe("pageIndexAt", () => {
  const starts = [0, 105, 210];

  test("その位置を含むページ", () => {
    expect(pageIndexAt(starts, 0)).toBe(0);
    expect(pageIndexAt(starts, 103)).toBe(0);
    expect(pageIndexAt(starts, 150)).toBe(1);
    expect(pageIndexAt(starts, 500)).toBe(2);
  });

  test("ページの始まりに丸められた位置も、そのページとみなす", () => {
    expect(pageIndexAt(starts, 104.6)).toBe(1);
  });
});
