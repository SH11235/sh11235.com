import { readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;
const MAX_BODY_BYTES = 2 * 1024 * 1024;

function isLoopback(remoteAddress) {
  return (
    remoteAddress === "127.0.0.1" || remoteAddress === "::1" || remoteAddress === "::ffff:127.0.0.1"
  );
}

const LOOPBACK_HOSTNAMES = new Set(["localhost", "127.0.0.1", "[::1]"]);

// loopback 接続だけでは、同じ PC のブラウザで開いた別サイトからのリクエストを区別できない。
// ブラウザが付ける Origin / Sec-Fetch-Site で、開発サーバー自身のページからの fetch だけを通す。
function isSameOriginRequest(req) {
  const host = req.headers.host;
  if (typeof host !== "string") return false;
  let hostname;
  try {
    hostname = new URL(`http://${host}`).hostname;
  } catch {
    return false;
  }
  if (!LOOPBACK_HOSTNAMES.has(hostname)) return false;

  const site = req.headers["sec-fetch-site"];
  if (site !== undefined && site !== "same-origin") return false;

  const origin = req.headers.origin;
  if (origin !== undefined) {
    if (origin !== `http://${host}` && origin !== `https://${host}`) return false;
  } else if (req.method !== "GET" || site === undefined) {
    return false;
  }
  return true;
}

function isJsonRequest(req) {
  const type = req.headers["content-type"];
  return typeof type === "string" && type.split(";")[0].trim().toLowerCase() === "application/json";
}

// インデントされた行 (ネストした属性・複数行文字列) を draft 指定とみなさないよう、行頭一致で見る。
function isDraftMarkdown(text) {
  const lines = text.split(/\r?\n/);
  if (lines[0].trim() !== "---") return false;
  const fmEnd = lines.findIndex((line, i) => i > 0 && line.trim() === "---");
  if (fmEnd < 0) return false;
  return lines.slice(1, fmEnd).some((line) => /^draft:\s*true\s*$/.test(line));
}

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}

async function readJsonBody(req) {
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    total += chunk.length;
    if (total > MAX_BODY_BYTES) {
      throw new Error("payload too large");
    }
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}

function resolveArticlePath(articlesDirPath, slug) {
  if (typeof slug !== "string" || !SLUG_RE.test(slug)) return null;
  const target = path.resolve(articlesDirPath, `${slug}.md`);
  if (!target.startsWith(articlesDirPath + path.sep)) return null;
  return target;
}

/**
 * astro dev 専用の下書き編集ミドルウェア。
 * configureServer 内だけで登録されるため、本番ビルド (astro build) には一切含まれない。
 */
export function draftEditorPlugin(articlesDirUrl) {
  const articlesDirPath = path.resolve(fileURLToPath(articlesDirUrl));

  return {
    name: "sh11235-draft-editor",
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (!req.url?.startsWith("/__draft-editor/")) {
          next();
          return;
        }
        if (!isLoopback(req.socket?.remoteAddress)) {
          sendJson(res, 403, { error: "localhost only" });
          return;
        }
        if (!isSameOriginRequest(req)) {
          sendJson(res, 403, { error: "same-origin only" });
          return;
        }

        let url;
        try {
          url = new URL(req.url, "http://localhost");
        } catch {
          sendJson(res, 400, { error: "bad request" });
          return;
        }

        if (req.method === "GET" && url.pathname === "/__draft-editor/source") {
          const slug = url.searchParams.get("slug");
          const filePath = resolveArticlePath(articlesDirPath, slug);
          if (!filePath) {
            sendJson(res, 400, { error: "invalid slug" });
            return;
          }
          try {
            const [content, info] = await Promise.all([readFile(filePath, "utf8"), stat(filePath)]);
            if (!isDraftMarkdown(content)) {
              sendJson(res, 403, { error: "only draft articles can be edited" });
              return;
            }
            sendJson(res, 200, { ok: true, content, mtimeMs: info.mtimeMs });
          } catch {
            sendJson(res, 404, { error: "article not found" });
          }
          return;
        }

        if (req.method === "POST" && url.pathname === "/__draft-editor/save") {
          if (!isJsonRequest(req)) {
            sendJson(res, 415, { error: "application/json only" });
            return;
          }
          let body;
          try {
            body = await readJsonBody(req);
          } catch (err) {
            sendJson(res, 400, { error: err instanceof Error ? err.message : "invalid json" });
            return;
          }

          const { slug, content, expectedMtimeMs } = body ?? {};
          const filePath = resolveArticlePath(articlesDirPath, slug);
          if (!filePath || typeof content !== "string" || !Number.isFinite(expectedMtimeMs)) {
            sendJson(res, 400, { error: "invalid request" });
            return;
          }

          try {
            const [current, info] = await Promise.all([readFile(filePath, "utf8"), stat(filePath)]);
            if (!isDraftMarkdown(current)) {
              sendJson(res, 403, { error: "only draft articles can be edited" });
              return;
            }
            if (Math.abs(info.mtimeMs - expectedMtimeMs) > 1) {
              sendJson(res, 409, {
                error: "ファイルが外部で更新されました。再読み込みしてから編集してください。",
                mtimeMs: info.mtimeMs,
              });
              return;
            }

            const normalized = content.replace(/\r\n/g, "\n").replace(/\n*$/, "\n");
            await writeFile(filePath, normalized, "utf8");
            server.watcher.emit("change", filePath);
            const updated = await stat(filePath);
            sendJson(res, 200, { ok: true, mtimeMs: updated.mtimeMs });
          } catch {
            sendJson(res, 500, { error: "failed to save file" });
          }
          return;
        }

        sendJson(res, 404, { error: "unknown endpoint" });
      });
    },
  };
}
