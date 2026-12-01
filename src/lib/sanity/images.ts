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

export const createSanityImageRepository = (): ImageRepository => ({
  async assetOf(url) {
    return sanityImageAssetOf(url) ?? null;
  },
});
