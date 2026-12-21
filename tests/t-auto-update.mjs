/* Auto-update: back after 5+ min away, the app reloads itself if the page or any of its script or style files
   changed on the server, and stays put if nothing did. */
import { openApp, check } from "./harness.mjs";

async function trial(file) {
  const { page, errors, done } = await openApp({});
  try {
    const tags = { "/index.html": "v1", ["/" + file]: "v1" };
    await page.route(/127\.0\.0\.1.*\/(index\.html|js\/.+\.js|css\/.+\.css)$/, r => {
      if (r.request().method() !== "HEAD") return r.continue();
      const p = new URL(r.request().url()).pathname;
      r.fulfill({ status: 200, headers: { etag: tags[p] || "same" } });
    });
    const skip = ms => page.evaluate(ms => { const RN = Date.now.bind(Date); Date.now = () => RN() + ms; }, ms);
    const vis = h => page.evaluate(h => { Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => h ? "hidden" : "visible" }); document.dispatchEvent(new Event("visibilitychange")); }, h);
    const away = async () => { await vis(true); await skip(6 * 6e4); await vis(false); await page.waitForTimeout(1500); };
    await page.waitForTimeout(8500);
    await page.evaluate(() => { window.__still = 1; }); await away();
    check(await page.evaluate(() => window.__still === 1), `Nothing changed: no reload after 5+ min away (${file})`);
    tags["/" + file] = "v2"; await away();
    /* The reload waits on a HEAD request per file, so on a slow machine it can still be under way here: wait for it instead of reading mid-navigation. */
    check(await page.waitForFunction(() => !window.__still, null, { timeout: 15000 }).then(() => true, () => false), `${file} changed on the server: reloads when you come back`);
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}

export default async function () {
  let fails = 0;
  for (const f of ["index.html", "js/chat/chat.js", "css/base.css"]) {
    try { await trial(f); } catch (e) { fails++; console.log("  " + e.message); }
  }
  return fails;
}
