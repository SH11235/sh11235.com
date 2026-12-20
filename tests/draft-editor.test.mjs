import assert from "node:assert/strict";
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { pathToFileURL } from "node:url";
import { draftEditorPlugin } from "../src/markdown/draft-editor.mjs";

test("local editor updates translated draft title and body in the correct locale folder", async (t) => {
  const root = await mkdtemp(path.join(tmpdir(), "draft-editor-test-"));
  t.after(() => rm(root, { recursive: true, force: true }));
  const draft = '---\ntitle: "Before"\ndraft: true\n---\n\nBefore body.\n';
  const edited = '---\ntitle: "更新後"\ndraft: true\n---\n\n更新後の本文。\n';
  const published = draft.replace("draft: true", "draft: false");
  const articles = path.join(root, "articles");
  const file = path.join(articles, "zh-TW", "example.md");
  const original = path.join(articles, "example.md");
  const outside = path.join(root, "outside.md");
  await mkdir(path.dirname(file), { recursive: true });
  await Promise.all([
    writeFile(file, draft),
    writeFile(original, draft),
    writeFile(outside, draft),
    writeFile(path.join(articles, "zh-TW", "published.md"), published),
  ]);
  await symlink(outside, path.join(articles, "zh-TW", "symlink.md"));
  let middleware;
  let changed;
  draftEditorPlugin(pathToFileURL(articles)).configureServer({
    middlewares: { use: (fn) => (middleware = fn) },
    watcher: { emit: (event, filename) => (changed = [event, filename]) },
  });
  const server = createServer((req, res) => middleware(req, res, () => res.end()));
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(() => {
    server.close();
  });
  const base = `http://127.0.0.1:${server.address().port}`;
  const headers = { origin: base, "sec-fetch-site": "same-origin" };
  const source = (id, options = headers) =>
    fetch(`${base}/__draft-editor/source?slug=${encodeURIComponent(id)}`, { headers: options });
  const get = await source("zh-tw/example");
  assert.equal(get.status, 200);
  const { content, mtimeMs } = await get.json();
  assert.equal(content, draft);
  const saved = await fetch(`${base}/__draft-editor/save`, {
    method: "POST",
    headers: { ...headers, "content-type": "application/json" },
    body: JSON.stringify({ slug: "zh-tw/example", content: edited, expectedMtimeMs: mtimeMs }),
  });
  assert.equal(saved.status, 200);
  assert.equal(await readFile(file, "utf8"), edited);
  assert.equal(await readFile(original, "utf8"), draft);
  assert.deepEqual(changed, ["change", file]);
  for (const invalid of ["fr/example", "ja/example", "zh-tw/../example", "../outside"]) {
    assert.equal((await source(invalid)).status, 400);
  }
  assert.equal((await source("zh-tw/symlink")).status, 404);
  assert.equal((await source("zh-tw/published")).status, 403);
  assert.equal(
    (await source("zh-tw/example", { ...headers, origin: "https://other.com" })).status,
    403,
  );
});
