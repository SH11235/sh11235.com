import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// 記事は src/content/articles/*.md を git push するだけで一覧・詳細ページが生成される
const articles = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/articles" }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    // 公開後に本文を直した日。構造化データの dateModified とサイトマップの lastmod に使う
    updated: z.coerce.date().optional(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
    // true の記事は astro dev のプレビューにだけ表示し、本番ビルド・RSS・サイトマップから外す
    draft: z.boolean().default(false),
  }),
});

export const collections = { articles };
