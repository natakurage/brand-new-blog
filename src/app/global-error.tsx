"use client";

import "./globals.css";

// サイト全体の枠（layout）の描画に失敗したときに、枠の代わりに出す
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="ja">
      <body className="p-8 space-y-4">
        <title>ページを表示できませんでした</title>
        <h1 className="text-3xl font-bold">ページを表示できませんでした</h1>
        <p>時間をおいて、もう一度お試しください。</p>
        <button type="button" className="btn" onClick={() => retry()}>再読み込み</button>
      </body>
    </html>
  );
}
