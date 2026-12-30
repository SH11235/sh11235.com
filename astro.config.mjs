import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { articleRoute, route } from "./src/i18n/locales.mjs";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import { draftEditorPlugin } from "./src/markdown/draft-editor.mjs";
import { externalLinks } from "./src/markdown/external-links.mjs";
import { urlEmbeds } from "./src/markdown/url-embeds.mjs";

// 記事 URL → 最後に本文を直した日。content collection は config からは読めないので frontmatter を直接読む
function articleLastmods() {
  const dir = fileURLToPath(new URL("./src/content/articles/", import.meta.url));
  const lastmods = new Map();
  for (const file of readdirSync(dir, { recursive: true })) {
    if (!file.endsWith(".md")) continue;
    const text = readFileSync(join(dir, file), "utf8");
    const lines = text.split(/\r?\n/).map((line) => line.trim());
    const fmEnd = lines.indexOf("---", 1);
    const frontmatter = lines[0] === "---" && fmEnd > 0 ? lines.slice(1, fmEnd) : [];
    const pick = (key) =>
      frontmatter
        .find((line) => line.startsWith(`${key}:`))
        ?.slice(key.length + 1)
        .trim();
    if (pick("draft") === "true") continue;
    const date = pick("updated") ?? pick("date");
    if (date) {
      const { locale, slug } = articleRoute(file.slice(0, -3));
      lastmods.set(
        new URL(route(locale, `/articles/${slug}/`), "https://sh11235.com").href,
        new Date(date),
      );
    }
  }
  return lastmods;
}
const lastmods = articleLastmods();

export default defineConfig({
  i18n: {
    defaultLocale: "ja",
    locales: ["ja", "en", "zh-CN", "zh-TW"],
    routing: { prefixDefaultLocale: false },
  },
  site: "https://sh11235.com",
  vite: {
    plugins: [draftEditorPlugin(new URL("./src/content/articles/", import.meta.url))],
  },
  integrations: [
    sitemap({
      i18n: {
        defaultLocale: "ja",
        locales: { ja: "ja", en: "en", "zh-CN": "zh-CN", "zh-TW": "zh-TW" },
      },
      serialize(item) {
        const lastmod = lastmods.get(item.url);
        return lastmod ? { ...item, lastmod: lastmod.toISOString() } : item;
      },
    }),
    {
      name: "url-embeds",
      hooks: {
        "astro:config:setup": ({ config }) => {
          // Astro's default Sätteri processor is already available here.
          config.markdown.processor.options.mdastPlugins.push(
            urlEmbeds(new URL("content/articles/", config.srcDir)),
          );
          config.markdown.processor.options.hastPlugins.push(externalLinks(config.site));
        },
      },
    },
  ],
});
