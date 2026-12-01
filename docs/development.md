# 開発の決まり

コードを読んでも分からない、複数のファイルにまたがる決まりとその理由を書く。

## ページの静的化

URL に動的なパラメータを持つページ（`/articles/[slug]`、`/articles/page/[page]` など）は、次の2つを export する。

```ts
export const ensureStatic = "navigation";
export const instant = false;
```

- `ensureStatic = "navigation"`：完成したページを返す。作り置きにない URL は完成を待ってから返すので、存在しなければ 404 になる。待たないと、先に枠を 200 で送ってしまう。
- `instant = false`：params を Suspense の外で読むので、移動では枠を先に出さず完成を待つ。fallback を置いていないため、空の枠より前のページのまま待つほうがよい。

トップ（`/`）は動的なパラメータを持たないので要らない。検索（`/search`）は `searchParams` を読むので `"navigation"` にできない。

### layout にまとめない理由

- 対象のページをルートグループに入れ、その layout に `ensureStatic` を置くと、グループの下の `opengraph-image` の URL の末尾にハッシュが付く（Next.js の `getMetadataRouteSuffix`）。`ogImageHref` で組み立てる URL と合わなくなり、JSON-LD の画像や埋め込みカードのバナーが 404 になる。
- `instant = false` は、layout に置くとその layout に入る移動にしか効かない。同じ layout の中のページ間の移動では、ページごとに検証される。
