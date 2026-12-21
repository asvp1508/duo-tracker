/* Shared test setup: serves the repo, swaps Firebase for tests/firebase-stub.js, signs in a seeded user
   and unlocks the app. Usage: const {app, page, errors, done} = await openApp({mine, theirs}); */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let pw;
try { pw = require("playwright"); } catch { pw = require("@playwright/test"); }
const { chromium } = pw;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stub = fs.readFileSync(path.join(root, "tests/firebase-stub.js"), "utf8");
const types = { ".html": "text/html", ".js": "text/javascript", ".png": "image/png", ".webp": "image/webp", ".json": "application/json", ".webmanifest": "application/json", ".ico": "image/x-icon", ".svg": "image/svg+xml" };

export const ME = { uid: "uMe", email: "me@example.com", name: "Arjun Test" };
export const BUD = { uid: "uBud", email: "bud@example.com", name: "Dhiya Test" };

export function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(root, p);
    if (!f.startsWith(root) || !fs.existsSync(f)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": types[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  return new Promise(r => srv.listen(0, "127.0.0.1", () => r(srv)));
}

/* Same split as the app's partsOf(): food, sets, time and sleep live in monthly docs, the rest in "core". */
const LOGS = ["food", "sets", "time", "sleep"];
const ym = ms => { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
function partsFor(uid, X, now) {
  const core = { updated: now, ...X }, out = {};
  for (const k of LOGS) {
    for (const e of X[k] || []) { const id = k + "-" + (k === "time" ? ym(e.start) : String(e.date).slice(0, 7)); (out[id] = out[id] || []).push(e); }
    delete core[k];
  }
  const docs = { [`people/${uid}/parts/core`]: { json: JSON.stringify(core) } };
  for (const id in out) docs[`people/${uid}/parts/${id}`] = { json: JSON.stringify(out[id]) };
  return docs;
}
export function seedDocs({ mine = {}, theirs = {}, extra = {} } = {}) {
  const now = Date.now();
  return {
    [`people/${ME.uid}`]: { name: ME.name, email: ME.email, updated: now },
    ...partsFor(ME.uid, mine, now),
    [`people/${BUD.uid}`]: { name: BUD.name, email: BUD.email, updated: now },
    ...partsFor(BUD.uid, theirs, now),
    ...extra,
  };
}

export async function openApp({ mine, theirs, extra, viewport = { width: 1280, height: 860 }, as = ME, browser: given, now, noUnlock } = {}) {
  const srv = await serve();
  const args = ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
  const browser = given || await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args } : { args });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, permissions: ["microphone"] });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push("console: " + m.text()); });
  /* Playwright checks the newest route first, so the catch-all goes in first. */
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await page.route(/gstatic\.com\/firebasejs\//, r => r.fulfill({ contentType: "text/javascript", body: "" }));
  await page.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r => r.fulfill({ contentType: "text/javascript", body: stub }));
  const seed = { me: as, docs: seedDocs({ mine, theirs, extra }) };
  await page.addInitScript(([s, n]) => {
    window.__SEED = s;
    if (!window.__TOUR) { try { localStorage.setItem("duoTracker.v1." + s.me.uid + ".news", JSON.stringify("dec19")); localStorage.setItem("duoTracker.v1." + s.me.uid + ".tour", "1"); } catch (e) {} }
    if (n) { const off = n - Date.now(), D = Date, RN = D.now; Date.now = () => RN() + off; window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [RN() + off])); } static now() { return RN() + off; } }; }
  }, [seed, now || 0]);
  const port = srv.address().port;
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  if (!noUnlock) {
    await unlock(page);
    await page.waitForSelector("#tabs [data-tab]", { timeout: 15000 });
  }
  const done = async () => { await ctx.close(); if (!given) await browser.close(); srv.close(); };
  return { page, errors, done, browser, port };
}

/* First run asks for a passcode; set one so the app opens. */
export async function unlock(page, code = "1234") {
  await page.waitForSelector("#rlGate input, #main .card", { timeout: 15000 });
  const gate = await page.$("#rlGate");
  if (!gate) return;
  const ins = await page.$$("#rlGate input[type=password]");
  for (const i of ins) await i.fill(code);
  await page.click("#rlGate button[type=submit], #rlGate form button");
  await page.waitForSelector("#rlGate", { state: "detached", timeout: 10000 });
}

export async function goTab(page, k) {
  await page.evaluate(k => { location.hash = k; }, k);
  await page.evaluate(k => { const b = document.querySelector(`[data-tab="${k}"]`); if (b) b.click(); else window.dispatchEvent(new HashChangeEvent("hashchange")); }, k);
  await page.waitForTimeout(150);
}

export function check(cond, msg) { if (!cond) throw new Error("FAILED: " + msg); console.log("  ok  " + msg); }
