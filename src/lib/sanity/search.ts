import type { ContentKind } from "@/lib/model/types";

// 種類ごとに、検索語を照らし合わせる欄
export const searchFieldsOf: { [K in ContentKind]: string[] } = {
  article: ["title", "description", "body"],
  song: ["title", "description", "lyrics"],
  postList: ["title", "description"],
  album: ["title", "description"],
};
// 入力は語の並びとして扱い、text::query の構文（句・除外・ワイルドカード・括弧）の文字は取り除く。
// Sanity はカタカナの連なりを1語として分けるので、前後に * を付けて語の途中でも当たるようにする。
// 漢字は1文字ずつ、英字は語ごとに分けられるので、そのままで当たる
export const textQueryOf = (text: string): string => text
  .replace(/["*()]/g, " ")
  .split(/\s+/)
  .map((word) => word.replace(/^-+/, ""))
  .filter(Boolean)
  .map((word) => word.replace(/[\p{Script=Katakana}ー]+/gu, (run) => ` *${run}* `).trim())
  .join(" ");
