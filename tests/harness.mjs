/* Shared test setup (server.mjs serves the repo, seed.mjs builds the data): swaps Firebase for the fake in firebase-stub*.js, signs in a seeded user
   and unlocks the app. Usage: const {app, page, errors, done} = await openApp({mine, theirs}); */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";
import { serve } from "./server.mjs";
import { ME, seedDocs } from "./seed.mjs";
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
  const seed = { me: as, docs: seedDocs({ mine: { look: "full", ...mine }, theirs, extra }) };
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

/* First run asks for a passcode; set one so the app opens. */
export async function unlock(page, code = "1234") {
  await page.waitForFunction(() => window.duoLoaded === true, null, { timeout: 15000 }); /* js/load.js has run every file */
  await page.waitForSelector("#rlGate input, #main .card", { timeout: 15000 });
  const gate = await page.$("#rlGate");
  if (!gate) return;
  const ins = await page.$$("#rlGate input[type=password]");
  for (const i of ins) await i.fill(code);
  await page.click("#rlGate button[type=submit], #rlGate form button");
  await page.waitForSelector("#rlGate", { state: "detached", timeout: 10000 });
}

/* Chat opens on its list; tests want the messages unless they pass closed. */
export async function goTab(page, k, closed) {
  await page.evaluate(k => { location.hash = k; }, k);
  await page.evaluate(k => { const b = document.querySelector(`[data-tab="${k}"]`); if (b) b.click(); else window.dispatchEvent(new HashChangeEvent("hashchange")); }, k);
  await page.waitForTimeout(150);
  if (k === "chat" && !closed) { const row = await page.$("[data-act=chatOpen]"); if (row) { await row.click(); await page.waitForTimeout(80); } }
}

export function check(cond, msg) { if (!cond) throw new Error("FAILED: " + msg); console.log("  ok  " + msg); }
