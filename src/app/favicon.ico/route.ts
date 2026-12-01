import { repositories } from "@/lib/data/repositories";

// アイコンは CMS が持つ。<link rel="icon"> を読まずにこの決まった場所を探すクライアントを、そこへ案内する
export async function GET() {
  const data = await repositories.siteSettings.get();
  return Response.redirect(data.favicon, 307);
}
