import { getCollection } from "astro:content";
import { articleRoute, route } from "./locales.mjs";
import type { Locale } from "./ui";

export async function articlePaths(locale: Locale) {
  const all = (
    await getCollection("articles", ({ data }) => import.meta.env.DEV || !data.draft)
  ).sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
  const articles = all.filter((article) => articleRoute(article.id).locale === locale);
  return articles.map((article, i) => {
    const { slug } = articleRoute(article.id);
    const alternates = Object.fromEntries(
      all
        .filter((peer) => !peer.data.draft && articleRoute(peer.id).slug === slug)
        .map((peer) => {
          const { locale, slug } = articleRoute(peer.id);
          return [locale, route(locale, `/articles/${slug}/`)];
        }),
    );
    return {
      params: { slug },
      props: { article, locale, alternates, newer: articles[i - 1], older: articles[i + 1] },
    };
  });
}
