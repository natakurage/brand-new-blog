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

// 抜粋と文字数は、原文の先頭と長さだけから作る。一覧では CMS に本文を丸ごと送らせず、これだけを切り出させるため。
// CMS 側でも同じ値を出せるよう、どちらもコードポイントで数える（記法を除いた文字数は CMS では数えられない）
export const digestSourceLength = 300;

export interface DigestSource {
  // 原文の先頭 digestSourceLength コードポイント
  head: string;
  // 原文のコードポイントの数
  length: number;
}

export const digestSourceOf = (markdown: string): DigestSource => {
  const codePoints = [...markdown];
  return { head: codePoints.slice(0, digestSourceLength).join(""), length: codePoints.length };
};

// 先頭で切るとコードブロックの途中で終わることがあり、そのままでは記法の記号が抜粋に残る
const codeFence = /^ {0,3}(`{3,}|~{3,})/gm;
const closeCodeFence = (markdown: string): string => {
  const fences = markdown.match(codeFence) ?? [];
  return fences.length % 2 === 1 ? `${markdown}\n${fences.at(-1)!.trim()}` : markdown;
};

export const digestOf = ({ head, length }: DigestSource): Digest => {
  const segments = segmentsOf(closeCodeFence(head));
  const excerpt = segments.slice(0, summaryLength).join("");
  const truncated = segments.length > summaryLength || length > digestSourceLength;
  return { excerpt: truncated ? `${excerpt}…` : excerpt, length, readingMinutes: Math.ceil(length / lettersPerMinute) };
};

export const excerptOf = (markdown: string): string => digestOf(digestSourceOf(markdown)).excerpt;

// 本文を持たないものの説明は Markdown で長くなりうるので、抜粋にする
export const describe = (item: ContentSummary): string => {
  return hasDigest(item) ? item.description || item.excerpt : excerptOf(item.description ?? "");
};
