import type { Metadata } from "next";
import type { GlobalSettings } from "@/lib/model/types";
import { rawFormats, rawHref, rssPath, type RawAddressable, type RawFormat } from "./href";

type OpenGraph = NonNullable<Metadata["openGraph"]>;

// images は含めない。ページで images を指定すると opengraph-image.tsx の画像より優先されてしまうため
export const siteOpenGraph = (settings: GlobalSettings) => ({
  type: "website",
  locale: "ja_JP",
  siteName: settings.siteName,
  description: settings.description,
}) satisfies OpenGraph;

// ページの openGraph は layout のものを丸ごと置き換えるので、サイト共通の値から組み立てる。
// og:url は OGP での正規の URL なので canonical と同じにする。path は metadataBase からの相対
export const pageMetadata = (settings: GlobalSettings, path: string, openGraph?: OpenGraph) => ({
  alternates: { canonical: path, types: siteAlternateTypes },
  openGraph: { ...siteOpenGraph(settings), url: path, ...openGraph },
}) satisfies Metadata;

// フィードの自動検出。ページの alternates は layout のものを丸ごと置き換えるので、どのページにも付ける
export const siteAlternateTypes = { "application/rss+xml": rssPath };

const mediaTypes: Record<RawFormat, string> = { md: "text/markdown", txt: "text/plain" };

// 同じ内容の別の形式。<link rel="alternate" type="..."> になる
export const rawAlternates = (item: RawAddressable) => Object.fromEntries(
  rawFormats.map((format) => [mediaTypes[format], rawHref(item, format)]),
);
