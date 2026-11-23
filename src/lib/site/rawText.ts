import type { BlogPost, Song } from "@/lib/model/types";
import { toPlainText } from "@/lib/model/summary";
import { creditTextOf, type CreditContext } from "./credit";
import type { RawFormat } from "./href";

export type RawTextContext = CreditContext & { preview: boolean };

// Markdown では段落の中の改行がつながるので、歌詞の1行ごとの改行を強制改行（行末の空白2つ）にする
export const lyricsMarkdown = (lyrics: string): string => lyrics.replaceAll(/(?<!\n)\n(?!\n)/g, "  \n");

// 項目を1つの文書として表したもの。/articles/x.md などで配り、全文のコピーにも使う
export const rawTextOf = (item: BlogPost | Song, format: RawFormat, ctx: RawTextContext): string => {
  const title = (ctx.preview ? "(プレビュー) " : "") + item.title;
  const lyrics = item.kind === "song" && item.lyrics ? item.lyrics : null;
  const credit = creditTextOf(item, ctx);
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
