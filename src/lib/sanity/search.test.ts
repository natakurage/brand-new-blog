import { describe, expect, test } from "vitest";
import { textQueryOf } from "./search";

describe("textQueryOf", () => {
  test("カタカナの連なりは語の途中でも当たるようにする", () => {
    expect(textQueryOf("ラゲ")).toBe("*ラゲ*");
    expect(textQueryOf("ニューラル")).toBe("*ニューラル*");
  });

  test("漢字・かな・英字はそのまま", () => {
    expect(textQueryOf("問題 AI")).toBe("問題 AI");
  });

  test("カタカナと他の文字が混ざる語は、カタカナの部分だけを広げる", () => {
    expect(textQueryOf("ギターを挫折")).toBe("*ギター* を挫折");
  });

  test("全角の空白でも区切る", () => {
    expect(textQueryOf("クラゲ　問題")).toBe("*クラゲ* 問題");
  });

  test("構文の文字は取り除く", () => {
    expect(textQueryOf("\"問題\" -AI (夢) *")).toBe("問題 AI 夢");
  });
});
