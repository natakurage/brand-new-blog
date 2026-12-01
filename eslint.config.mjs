import { defineConfig } from "eslint/config";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

// 層の境界。no-restricted-imports は後に書いた設定が前のものを置き換えるので、ファイルごとに禁止を組み合わせて渡す
const sanity = {
  group: ["next-sanity", "next-sanity/*", "@sanity/*", "**/sanity", "**/sanity/**"],
  message: "Sanity は lib/sanity/ と lib/data/source.ts の中だけで使う",
};
const source = {
  group: ["@/lib/data/source", "**/source"],
  message: "CMS はキャッシュの層（lib/data/repositories.ts）を通して使う",
};
const domain = {
  group: ["next", "next/*", "react", "react/*", "react-dom", "server-only", "@/*", "../*"],
  message: "モデル（lib/model/）はフレームワークにも他の層にも依存しない",
};
const nextLink = {
  group: ["next/link"],
  message: "リンクは components/Link を使う",
};
const restrict = (...patterns) => ({ "no-restricted-imports": ["error", { patterns }] });

export default defineConfig([
  {
    extends: [...nextCoreWebVitals, ...nextTypescript],
    rules: {
      semi: ["error", "always"],
    },
  },
  {
    files: ["src/**"],
    rules: restrict(sanity, source, nextLink),
  },
  {
    files: ["src/**/*.tsx"],
    rules: { "react/forbid-elements": ["error", { forbid: [{ element: "a", message: "リンクは components/Link を使う" }] }] },
  },
  {
    // リンクの使い分けを決める唯一の場所
    files: ["src/components/Link.tsx"],
    rules: { ...restrict(sanity, source), "react/forbid-elements": "off" },
  },
  {
    files: ["src/lib/model/**"],
    rules: restrict(sanity, source, domain),
  },
  {
    // CMS と直接やりとりする入口（キャッシュの層、変更通知、プレビュー）
    files: ["src/lib/data/repositories.ts", "src/app/api/revalidate/route.ts", "src/app/api/preview/route.ts", "src/app/layout.tsx"],
    rules: restrict(sanity),
  },
  {
    files: ["src/lib/data/source.ts", "src/lib/sanity/**"],
    rules: { "no-restricted-imports": "off" },
  },
]);
