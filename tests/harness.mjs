/* Shared test setup (server.mjs serves the repo, seed.mjs builds the data): swaps Firebase for the fake in firebase-stub*.js, signs in a seeded user
   and unlocks the app. Usage: const {app, page, errors, done} = await openApp({mine, theirs}); */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { serve } from "./server.mjs";
import { ME, seedDocs } from "./seed.mjs";
import { unlock } from "./page-steps.mjs";
export { unlock, goTab } from "./page-steps.mjs";
export { serve } from "./server.mjs";
export { ME, BUD, seedDocs } from "./seed.mjs";

const require = createRequire(import.meta.url);
let pw;
try { pw = require("playwright"); } catch { pw = require("@playwright/test"); }
const { chromium } = pw;

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const stub = ["firebase-stub-keep.js", "firebase-stub-merge.js", "firebase-stub-store.js", "firebase-stub.js"].map(f => fs.readFileSync(path.join(root, "tests", f), "utf8")).join("\n");

export async function openApp({ mine, theirs, extra, viewport = { width: 1280, height: 860 }, as = ME, browser: given, now } = {}) {
  const srv = await serve();
  const args = ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--autoplay-policy=no-user-gesture-required"];
  const browser = given || await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM, args } : { args });
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, permissions: ["microphone", "camera"] });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push("pageerror: " + e.message));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource|ERR_|net::/.test(m.text())) errors.push("console: " + m.text()); });
  /* Playwright checks the newest route first, so the catch-all goes in first. */
  await page.route(/^https?:\/\/(?!127\.0\.0\.1)/, r => r.abort());
  await page.route(/gstatic\.com\/firebasejs\//, r => r.fulfill({ contentType: "text/javascript", body: "" }));
  await page.route(/gstatic\.com\/firebasejs\/.*firebase-app-compat/, r => r.fulfill({ contentType: "text/javascript", body: stub }));
  /* Feature tests run in the Quest layout, where every tab and card is on screen. The default layout folds most of them away and has its
     own tests (t-clean-*.mjs), which pass look: "clean". */
  const seed = { me: as, docs: seedDocs({ mine: { look: "full", lw: "off", ...mine }, theirs, extra }) };
  await page.addInitScript(([s, n]) => {
    window.__SEED = s;
    if (!window.__TOUR) { try { localStorage.setItem("duoTracker.v1." + s.me.uid + ".news", JSON.stringify("dec24")); localStorage.setItem("duoTracker.v1." + s.me.uid + ".tour", "1"); } catch (e) {} }
    if (n) { const off = n - Date.now(), D = Date, RN = D.now; Date.now = () => RN() + off; window.Date = class extends D { constructor(...a) { super(...(a.length ? a : [RN() + off])); } static now() { return RN() + off; } }; }
  }, [seed, now || 0]);
  const port = srv.address().port;
  await page.goto(`http://127.0.0.1:${port}/index.html`);
  await unlock(page);
  await page.waitForSelector("#tabs [data-tab]", { timeout: 15000 });
  const done = async () => { await ctx.close(); if (!given) await browser.close(); srv.close(); };
  return { page, errors, done, browser, port };
}

export function check(cond, msg) { if (!cond) throw new Error("FAILED: " + msg); console.log("  ok  " + msg); }
