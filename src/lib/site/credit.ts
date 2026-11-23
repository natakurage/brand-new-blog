import type { BlogPost, Song } from "@/lib/model/types";
import { absoluteUrlOf } from "./href";
import { licenseLabel } from "@/lib/model/license";
import type { Calendar } from "./date";

export type CreditContext = { author: string; origin: string; calendar: Calendar };

const field = (key: string, value: string): string => `${key}: ${value}`;

const toList = (lines: string[]): string => lines.map((line) => `- ${line}`).join("\n");

// 作り手の行だけが種類で違う。曲の credit は自由記述の行なので、ページの表示と同じくそのまま並べる
const creatorLines = (item: BlogPost | Song, author: string): string[] => {
  switch (item.kind) {
    case "article":
      return [field("著者", author)];
    case "song":
      return [field("アーティスト", item.artist.join(", ")), ...item.credit];
    default:
      return item satisfies never;
  }
};

export const creditTextOf = (item: BlogPost | Song, { author, origin, calendar }: CreditContext): string => {
  return toList([
    field("タイトル", item.title),
    ...creatorLines(item, author),
    field("作成年", calendar.year(item.createdAt).toString()),
    field("URL", absoluteUrlOf(item, origin)),
    field("ライセンス", licenseLabel(item.license)),
  ]);
};
