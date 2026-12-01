import type { MetadataRoute } from "next";
import { ORIGIN } from "@/lib/config";
import { sitemapPath } from "@/lib/site/href";

// 検索結果は noindex で外すので、ここでは禁じない（クロールを禁じると noindex が読まれない）
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", disallow: "/api/" },
    sitemap: new URL(sitemapPath, ORIGIN).href,
  };
}
