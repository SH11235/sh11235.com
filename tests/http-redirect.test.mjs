import test from "node:test";
import assert from "node:assert/strict";
import redirect from "../http-redirect.mjs";

test("HTTP redirects preserve the locale, path and query", () => {
  for (const path of ["/", "/en/", "/zh-TW/articles/?a=1&b=%2F", "//example.org/"]) {
    const response = redirect.fetch(new Request("http://sh11235.com" + path));
    assert.equal(response.status, 301);
    assert.equal(response.headers.get("location"), "https://sh11235.com" + path);
  }
});
