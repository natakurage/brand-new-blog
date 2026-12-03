これはナタクラゲのブログシステムです。カスタマイズすればだれでも使えます。

## 使用技術
- Next.js
- ~Contentful~ Sanity.io
- TailwindCSS
- DaisyUI

## 使い方

### インストール

```bash
pnpm install
```

### Sanity.ioの設定
@types/sanity/sanity.types.tsを見て察してください。

### 環境変数

以下を設定してください。

| 環境変数 | 説明 |
|:--------| ---- |
|SANITY_PROJECT_ID | SanityのProject ID |
|SANITY_DATASET_NAME | Sanityのデータセット名 |
|SANITY_VIEWER_TOKEN | SanityのAPIトークン（閲覧者権限必須） |
|SANITY_WEBHOOK_SECRET | Sanity の webhook の Secret と同じ値（`/api/revalidate` が署名の照合に使う） |
|NEXT_PUBLIC_ORIGIN | サイトのオリジン |
|DEV_ALLOWED_ORIGINS | 開発サーバーを localhost 以外（スマホなど）から開くときのホスト名。カンマ区切り。省略可 |

秘密でない値（Project ID・データセット名・オリジンなど）は `.env`、トークンと Secret は `.env.local` に書きます。どちらも git には入れません。本番（Vercel など）では、ホスティングの環境変数に平文で設定します。

### 環境変数の暗号化

`.env.local` は dotenvx で暗号化し、その復号の鍵を gpg のパスフレーズで守ります。初めに一度だけ、次を実行します（gpg が必要です）。

```bash
pnpm encrypt    # .env.local を暗号化し、鍵を .env.keys に書き出す
pnpm setup-key  # .env.keys の鍵をパスフレーズで暗号化して .dotenvx.key.gpg に保存し、.env.keys を消す
```

以後 `pnpm dev`・`pnpm build`・`pnpm start` は、起動のたびにパスフレーズを聞き、鍵を復号してから動きます。`.env.local` が暗号化されていなければ、パスフレーズは聞かれません。中身を見るときは `pnpm decrypt` を使います。

### Sanity の webhook

内容を更新したときにページを作り直すため、Sanity の管理画面で GROQ-powered webhook を作ります。

- URL: `<NEXT_PUBLIC_ORIGIN>/api/revalidate`（POST）
- Secret: `SANITY_WEBHOOK_SECRET` と同じ値
- フィルターと Projection: `src/lib/sanity/webhook.ts` の先頭のコメントのとおり（受け取る側のコードと対になっているので、変えるときは両方を合わせる）

### プレビュー

下書きは draft mode で見ます。入口は `/api/preview` で、Sanity Studio の Presentation tool の `previewUrl.previewMode.enable` にこのパスを設定します。下書きは `SANITY_VIEWER_TOKEN` で読みます。プレビュー中はページの上に知らせが出て、そこから終えられます。

## 開発

```bash
pnpm dev        # 開発サーバー
pnpm build      # 本番用のビルド
pnpm lint       # ESLint
pnpm typecheck  # ルートの型を生成してから tsc
pnpm test       # vitest
```

ページの静的化など、開発の決まりは [docs/development.md](docs/development.md) にあります。

## ライセンス

このプロジェクトのコードは~MIT ライセンス~ ~GPLv3（2024/12/15変更）~ AGPLv3（2025/06/28再変更）の下で提供されています。詳細は `LICENSE` ファイルをご参照ください。

## TODO

- [x] Add RSS feed
- [x] Add Embed Card
- [ ] Add Google Analytics?
- [x] コンテンツとプログラムの分離（？）
