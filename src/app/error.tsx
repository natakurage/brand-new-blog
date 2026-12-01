"use client";

import Link from "@/components/Link";

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return (
    <main className="space-y-4">
      <h1 className="text-3xl font-bold">ページを表示できませんでした</h1>
      <p>時間をおいて、もう一度お試しください。</p>
      <div className="flex gap-4">
        <button type="button" className="btn" onClick={() => retry()}>再読み込み</button>
        <Link href="/" className="btn btn-ghost">トップページへ</Link>
      </div>
    </main>
  );
}
