import { repositories } from "@/lib/data/repositories";
import { ogImageSize, renderOgImage } from "@/lib/site/ogImage";

// 個別の画像を持たないページの既定
export const size = ogImageSize;
export const contentType = "image/png";

export default async function Image() {
  const data = await repositories.siteSettings.get();
  return renderOgImage({ title: data.siteName });
}
