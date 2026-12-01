import Link from "@/components/Link";
import { repositories } from "@/lib/data/repositories";

export async function generateMetadata() {
  const data = await repositories.siteSettings.get();
  return { title: "ページが見つかりません - " + data.siteName };
}

export default function NotFound() {
  return (
    <main className="space-y-4">
      <h1 className="text-3xl font-bold">ページが見つかりません</h1>
      <p>お探しのページは、移動または削除された可能性があります。</p>
      <Link href="/" className="link">トップページへ</Link>
    </main>
  );
}
