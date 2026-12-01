import { isSanityImageUrl, tryGetImageDimensions } from "@sanity/asset-utils";
import type { ImageAsset } from "@/lib/model/types";
import type { ImageRepository } from "@/lib/model/repository";

// Sanity の画像の URL には寸法が入っているので、公式の asset-utils で読む
export const sanityImageAssetOf = (url: string): ImageAsset | undefined => {
  if (!isSanityImageUrl(url)) {
    return undefined;
  }
  const dimensions = tryGetImageDimensions(url);
  return dimensions && { url, width: dimensions.width, height: dimensions.height };
};

// Sanity の画像の配信は URL の w で縮める。fit=max で元より大きくはしない
export const sanityImageUrlFor = (url: string, width: number): string => {
  if (!isSanityImageUrl(url)) {
    return url;
  }
  const resized = new URL(url);
  resized.searchParams.set("w", String(width));
  resized.searchParams.set("fit", "max");
  return resized.href;
};

export const createSanityImageRepository = (): ImageRepository => ({
  async assetOf(url) {
    return sanityImageAssetOf(url) ?? null;
  },
  async urlFor(url, width) {
    return sanityImageUrlFor(url, width);
  },
});
