import { cacheLife } from "next/cache";
import { repositories } from "@/lib/data/repositories";
import { ORIGIN } from "@/lib/config";
import { describe } from "@/lib/model/excerpt";
import { addressOf, hasOgImage, ogImageHref } from "@/lib/site/href";
import { pageMetadataOf } from "./pageMetadata";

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

// 本文の形式（.md・.txt）へのリンクも、その項目として表す
async function internalPreview(path: string): Promise<LinkPreview> {
  const url = new URL(path, ORIGIN);
  const address = addressOf(url.pathname);
  if (!address) {
    return { status: "noPreview" };
  }
  const found = await repositories[address.item.kind].findBySlug(address.item.slug);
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
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) {
    return { status: "noPreview" };
  }
  return { status: "found", metadata: pageMetadataOf(Buffer.from(await response.arrayBuffer()), contentType, url) };
}

const fetchPage = async (url: string): Promise<Response | null> => {
  try {
    return await fetch(url, { signal: AbortSignal.timeout(5000) });
  } catch {
    return null;
  }
};
