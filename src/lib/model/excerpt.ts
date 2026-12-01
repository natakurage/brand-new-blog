import removeMd from "remove-markdown";
import { hasDigest, type ContentSummary, type Digest } from "./types";

const lettersPerMinute = 500;
const summaryLength = 100;

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

export const toPlainText = (markdown: string): string => {
  return removeMd(markdown);
};

const graphemesOf = (text: string): string[] => Array.from(segmenter.segment(text), (s) => s.segment);

const segmentsOf = (markdown: string): string[] => graphemesOf(toPlainText(markdown));

const truncateSegments = (segments: string[], length: number): string => (
  segments.slice(0, length).join("") + (segments.length > length ? "…" : "")
);

// 文字の途中で切らないよう書記素で数え、切り詰めたときだけ … を付ける
export const truncate = (text: string, length: number): string => truncateSegments(graphemesOf(text), length);

export const excerptOf = (markdown: string): string => truncateSegments(segmentsOf(markdown), summaryLength);

export const digestOf = (markdown: string): Digest => {
  const segments = segmentsOf(markdown);
  const length = segments.length;
  return { excerpt: truncateSegments(segments, summaryLength), length, readingMinutes: Math.ceil(length / lettersPerMinute) };
};

// 本文を持たないものの説明は Markdown で長くなりうるので、抜粋にする
export const describe = (item: ContentSummary): string => {
  return hasDigest(item) ? item.description || item.excerpt : excerptOf(item.description ?? "");
};
