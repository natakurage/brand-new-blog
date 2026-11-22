import { load } from "cheerio";
import { cacheLife } from "next/cache";
import type { Addressable, Content, Tag } from "@/lib/model/types";
import { repositories } from "@/lib/data/repositories";
import { ORIGIN } from "@/lib/config";
import { describe } from "@/lib/model/summary";
import { addressOf, hasOgImage, ogImageHref } from "@/lib/site/href";

export interface LinkCardData {
  metadata: {
      website: string;
      title: string;
      description: string | undefined;
      banner: string | undefined;
      themeColor: string | undefined;
  };
  favicons: string[];
};

// noPreview はリンク先が存在するがプレビューを作れないもの（Web ページでない、プレビュー未対応の内部ページ）。
// unavailable は一時的に取得できなかったもの
export type LinkPreview =
  | { status: "found"; metadata: LinkCardData }
  | { status: "notFound" }
  | { status: "noPreview" }
  | { status: "unavailable" };

export async function fetchLinkPreview(url: string): Promise<LinkPreview> {
  return url.startsWith("/") ? internalPreview(url) : externalPreview(url);
}

const find = (item: Addressable): Promise<Content | Tag | null> => {
  switch (item.kind) {
    case "article":
      return repositories.articles.findBySlug(item.slug);
    case "song":
      return repositories.songs.findBySlug(item.slug);
    case "postList":
      return repositories.postLists.findBySlug(item.slug);
    case "album":
      return repositories.albums.findBySlug(item.slug);
    case "tag":
      return repositories.tags.findBySlug(item.slug);
    default:
      return item.kind satisfies never;
  }
};

// 本文の形式（.md・.txt）へのリンクも、その項目として表す
async function internalPreview(path: string): Promise<LinkPreview> {
  const url = new URL(path, ORIGIN);
  const address = addressOf(url.pathname);
  if (!address) {
    return { status: "noPreview" };
  }
  const found = await find(address.item);
  if (!found) {
    return { status: "notFound" };
  }
  const data = await repositories.siteSettings.get();
  return {
    status: "found",
    metadata: {
      metadata: {
        website: url.href,
        title: found.kind === "tag" ? `#${found.name}` : found.title,
        description: found.kind === "tag" ? undefined : describe(found),
        banner: hasOgImage(found) ? new URL(ogImageHref(found), ORIGIN).href : undefined,
        themeColor: undefined,
      },
      favicons: [data.favicon],
    },
  };
}

// 結果によってキャッシュの寿命を変える。一時的な失敗はすぐ取り直す
async function externalPreview(url: string): Promise<LinkPreview> {
  "use cache";
  const response = await fetchPage(url);
  if (response === null || (!response.ok && response.status !== 404 && response.status !== 410)) {
    cacheLife("hours");
    return { status: "unavailable" };
  }
  if (!response.ok) {
    cacheLife("days");
    return { status: "notFound" };
  }
  cacheLife("weeks");
  if (!response.headers.get("content-type")?.includes("text/html")) {
    return { status: "noPreview" };
  }
  const $ = load(await response.text());
  const favicons = Array.from($("link[rel='icon'],link[rel='shortcut icon'],link[rel='apple-touch-icon']"))
    .map((favicon) => resolveUrl(favicon.attribs.href, url))
    .filter((href) => href !== undefined);
  if (favicons.length === 0) {
    favicons.push(new URL("favicon.ico", new URL(url).origin).href);
  }
  return {
    status: "found",
    metadata: {
      metadata: {
        website: url,
        title: $("title").text(),
        description: $("meta[name='description']").attr("content"),
        banner: resolveUrl($("meta[property='og:image']").attr("content"), url),
        themeColor: safeColor($("meta[name='theme-color']").attr("content")),
      },
      favicons,
    },
  };
}

const fetchPage = async (url: string): Promise<Response | null> => {
  try {
    return await fetch(url, { signal: AbortSignal.timeout(5000) });
  } catch {
    return null;
  }
};

// 外部のサイトが書いた値を style に入れるので、色の形をしたものだけを通す（";" などで別の CSS を足されないように）
const colorPattern = /^(#[0-9a-f]{3,8}|(rgb|rgba|hsl|hsla)\([0-9.,%\s/]+\))$/i;

const safeColor = (value: string | undefined): string | undefined => {
  const color = value?.trim();
  return color && colorPattern.test(color) ? color : undefined;
};

const resolveUrl = (href: string | undefined, base: string): string | undefined => {
  if (!href) {
    return undefined;
  }
  try {
    return new URL(href, base).href;
  } catch {
    return undefined;
  }
};
