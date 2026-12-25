/* Tiny static server for the tests: serves the repo folder on a random local port. */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const types = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".json": "application/json", ".webmanifest": "application/json", ".ico": "image/x-icon", ".svg": "image/svg+xml", ".css": "text/css" };

/* stamp: gives every file a deploy time like the real hosts do, {at, slow (ms per answer), down, seen: [urls]}; read on each request, so a test can change it. */
export function serve(stamp) {
  const srv = http.createServer(async (req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    const head = { "content-type": types[path.extname(f)] || "application/octet-stream" };
    if (stamp) {
      if (req.method === "GET") stamp.seen.push(p);
      if (stamp.down) return req.socket.destroy();
      if (stamp.slow) await new Promise(r => setTimeout(r, stamp.slow));
      head["last-modified"] = new Date(stamp.at).toUTCString();
    }
    res.writeHead(200, head);
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv)));
}
