import type { BlogPost, Song } from "@/lib/model/types";
import { toPlainText } from "@/lib/model/summary";
import { getCreditText, getSongCreditText } from "./credit";
import type { Calendar } from "./date";
import type { RawFormat } from "./href";

export type RawTextContext = { author: string; origin: string; calendar: Calendar; preview: boolean };

// Markdown では段落の中の改行がつながるので、歌詞の1行ごとの改行を強制改行（行末の空白2つ）にする
export const lyricsMarkdown = (lyrics: string): string => lyrics.replaceAll(/(?<!\n)\n(?!\n)/g, "  \n");

const creditOf = (item: BlogPost | Song, { author, origin, calendar }: RawTextContext): string => {
  switch (item.kind) {
    case "article":
      return getCreditText(item, author, origin, calendar);
    case "song":
      return getSongCreditText(item, origin, calendar);
    default:
      return item satisfies never;
  }
};

// 項目を1つの文書として表したもの。/articles/x.md などで配り、全文のコピーにも使う
export const rawTextOf = (item: BlogPost | Song, format: RawFormat, ctx: RawTextContext): string => {
  const title = (ctx.preview ? "(プレビュー) " : "") + item.title;
  const lyrics = item.kind === "song" && item.lyrics ? item.lyrics : null;
  const credit = creditOf(item, ctx);
  switch (format) {
    case "md": {
      const sections = [`# ${title}`, item.content, ...(lyrics ? ["## Lyrics", lyricsMarkdown(lyrics)] : [])];
      return `${sections.join("\n\n")}\n\n---\n\n${credit}\n`;
    }
    case "txt": {
      const sections = [title, toPlainText(item.content), ...(lyrics ? ["Lyrics", lyrics] : [])];
      return `${sections.join("\n\n")}\n\n${"-".repeat(40)}\n${credit}\n`;
    }
    default:
      return format satisfies never;
  }
};
