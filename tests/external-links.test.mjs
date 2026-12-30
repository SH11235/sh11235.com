import assert from "node:assert/strict";
import test from "node:test";
import { externalLinks } from "../src/markdown/external-links.mjs";

function visitLink(href) {
  const properties = { href };
  externalLinks("https://sh11235.com").element.visit(
    { properties },
    { setProperty: (_node, key, value) => (properties[key] = value) },
  );
  return properties;
}

test("links to other sites open in a new tab", () => {
  for (const href of ["https://github.com/SH11235", "https://ramu-shogi.sh11235.com/"]) {
    assert.deepEqual(visitLink(href), { href, target: "_blank", rel: "noopener" });
  }
});

test("links within the site and non-web links stay in the same tab", () => {
  for (const href of [
    "/articles/denryusen7/",
    "https://sh11235.com/articles/denryusen7/",
    "#user-content-fn-1",
    "mailto:someone@example.com",
  ]) {
    assert.deepEqual(visitLink(href), { href });
  }
});
