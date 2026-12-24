import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { articleRoute, locales, route } from "../src/i18n/locales.mjs";

test("article routes normalize locale case and Windows separators", () => {
  for (const id of ["zh-tw/shogi-project-map", "zh-TW\\shogi-project-map"]) {
    assert.deepEqual(articleRoute(id), { locale: "zh-TW", slug: "shogi-project-map" });
  }
});

test("build output has reciprocal locale links and localized lastmod, not fallback articles", () => {
  const sitemap = readFileSync("dist/sitemap-0.xml", "utf8");
  for (const lang of locales) {
    for (const path of ["/", "/articles/"]) {
      const url = route(lang, path);
      const html = readFileSync(`dist${url}index.html`, "utf8");
      assert.doesNotMatch(html, /navigator\.languages?|sh11235-locale|location\.replace\(/, url);
      assert.ok(html.includes(`<html lang="${lang}"`), url);
      assert.ok(html.includes(`rel="canonical" href="https://sh11235.com${url}"`), url);
      for (const peer of locales) {
        assert.ok(html.includes(`hreflang="${peer}" href="${route(peer, path)}"`), url);
        assert.ok(
          html.includes(`hreflang="${peer}" href="https://sh11235.com${route(peer, path)}"`),
          url,
        );
      }
      const entry = sitemap
        .split("<url>")
        .find((item) => item.startsWith(`<loc>https://sh11235.com${url}</loc>`));
      assert.ok(entry, url);
      for (const peer of locales) {
        assert.ok(
          entry.includes(`hreflang="${peer}" href="https://sh11235.com${route(peer, path)}"`),
          `${url} sitemap alternate ${peer}`,
        );
      }
    }
    if (lang !== "ja")
      assert.equal(existsSync(`dist/${lang}/articles/denryusen7/index.html`), false);
  }
  const jpOnly = readFileSync("dist/articles/denryusen7/index.html", "utf8");
  assert.doesNotMatch(jpOnly, /hreflang=/);
  const jpOnlyEntry = sitemap
    .split("<url>")
    .find((item) => item.startsWith("<loc>https://sh11235.com/articles/denryusen7/</loc>"));
  assert.ok(jpOnlyEntry);
  assert.match(jpOnlyEntry, /<lastmod>2026-12-18/);
  assert.doesNotMatch(jpOnlyEntry, /hreflang=/);
  assert.doesNotMatch(readFileSync("dist/rss.xml", "utf8"), /zh-CN|zh-TW|\/en\/articles/);
});
