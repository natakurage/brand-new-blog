import { loadBuffer } from "cheerio";
import type { LinkCardData } from "./linkCard";

// 文字コードは、HTML の仕様どおり BOM・HTTP の charset・<meta charset> の順に判定する
export const pageMetadataOf = (body: Buffer, contentType: string, url: string): LinkCardData => {
  const charset = /charset=([^;]+)/i.exec(contentType)?.[1]?.trim();
  const $ = loadBuffer(body, { encoding: { transportLayerEncodingLabel: charset } });
  const content = (selector: string): string | undefined => $(selector).attr("content")?.trim() || undefined;
  const favicons = Array.from($("link[rel='icon'],link[rel='shortcut icon'],link[rel='apple-touch-icon']"))
    .map((favicon) => resolveUrl(favicon.attribs.href, url))
    .filter((href) => href !== undefined);
  if (favicons.length === 0) {
    favicons.push(new URL("favicon.ico", new URL(url).origin).href);
  }
  return {
    metadata: {
      website: url,
      title: content("meta[property='og:title']") ?? $("title").text().trim(),
      description: content("meta[property='og:description']") ?? content("meta[name='description']"),
      banner: resolveUrl(content("meta[property='og:image']"), url),
      themeColor: safeColor(content("meta[name='theme-color']")),
    },
    favicons,
  };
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
