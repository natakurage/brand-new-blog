import removeMd from "remove-markdown";
import { hasDigest, type ContentSummary, type Digest } from "./types";

const lettersPerMinute = 500;
const summaryLength = 100;

const segmenter = new Intl.Segmenter("ja", { granularity: "grapheme" });

export const toPlainText = (markdown: string): string => {
  return removeMd(markdown);
};

const segmentsOf = (markdown: string): string[] => Array.from(segmenter.segment(toPlainText(markdown)), (s) => s.segment);

const excerptOfSegments = (segments: string[]): string => (
  segments.slice(0, summaryLength).join("") + (segments.length > summaryLength ? "…" : "")
);

export const excerptOf = (markdown: string): string => excerptOfSegments(segmentsOf(markdown));

export const digestOf = (markdown: string): Digest => {
  const segments = segmentsOf(markdown);
  const length = segments.length;
  return { excerpt: excerptOfSegments(segments), length, readingMinutes: Math.ceil(length / lettersPerMinute) };
};

// 本文を持たないものの説明は Markdown で長くなりうるので、抜粋にする
export const describe = (item: ContentSummary): string => {
  return hasDigest(item) ? item.description || item.excerpt : excerptOf(item.description ?? "");
};
