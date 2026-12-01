import { repositories } from "@/lib/data/repositories";
import { ogImageSize, renderOgImage } from "@/lib/site/ogImage";

export const size = ogImageSize;
export const contentType = "image/png";

export default async function Image() {
  const data = await repositories.siteSettings.get();
  return renderOgImage({ title: data.siteName });
}
