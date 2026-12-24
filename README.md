# sh11235.com

SH11235 のホームページ。作っているソフトウェアと記事への入口。

Astro の静的出力を Cloudflare Workers (static assets) で配信する。

## 構成

- `src/pages/index.astro` — トップ (`src/components/Home.astro`)
- `src/content/articles/*.md` — 記事。frontmatter (`title` / `date` / `updated?` / `description?` / `ogImage?`) 付き markdown を置いて push すると一覧と詳細ページが生成される
- `src/styles/global.css` — デザイントークン (胡粉白 / 墨 / 黄楊 / 朱) と全スタイル

## 開発

```sh
pnpm install
pnpm dev
```

## デプロイ

main への push で GitHub Actions が build + `wrangler deploy` する
(repository secrets: `CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID`)。手動なら:

```sh
pnpm deploy
```

## 記事の追加

```sh
cat > src/content/articles/my-post.md << 'MD'
---
title: 記事タイトル
date: 2026-08-11
---
本文 (markdown)
MD
git add . && git commit && git push   # → CD で https://sh11235.com/articles/my-post/ が生える
```

## 多言語ページ

日本語の URL はそのまま、英語は `/en/`、簡体字は `/zh-CN/`、繁体字は `/zh-TW/` に置く。トップを含め、ブラウザーの言語や過去の選択による自動転送は行わない。ヘッダーの言語メニューで切り替える。

翻訳記事は `src/content/articles/<locale>/<元記事と同じslug>.md` に置く。公開した翻訳だけが本文の言語切替・hreflang とサイトマップに現れる。既存の RSS は日本語のみ。翻訳側にも `date` と必要に応じて `updated` を設定する。変更後は `pnpm build && node --test tests/i18n.test.mjs`。

## HTTP から HTTPS への転送

`http://sh11235.com/*` だけを別の Worker で 301 転送する。HTTPS は静的ファイルを直接配信する。転送処理やルートを変更したときは、サイト本体の自動配備とは別に `pnpm exec wrangler deploy --config wrangler.redirect.jsonc` で反映する。
