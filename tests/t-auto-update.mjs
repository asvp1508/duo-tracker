/* Auto-update: back after 5+ min away, the app reloads itself if there was a deploy (the hosts stamp every file with the
   deploy's time, so the page's stamp is enough), and stays put if there wasn't. */
import { openApp, check } from "./harness.mjs";

async function trial() {
  const { page, errors, done } = await openApp({});
  try {
    let at = Date.now() - 864e5, asked = 0;
    await page.route(/127\.0\.0\.1.*\/(index\.html|js\/.+\.js|css\/.+\.css)$/, r => {
      if (r.request().method() !== "HEAD") return r.continue();
      asked++; r.fulfill({ status: 200, headers: { "last-modified": new Date(at).toUTCString() } });
    });
    const skip = ms => page.evaluate(ms => { const RN = Date.now.bind(Date); Date.now = () => RN() + ms; }, ms);
    const vis = h => page.evaluate(h => { Object.defineProperty(document, "hidden", { configurable: true, get: () => h }); Object.defineProperty(document, "visibilityState", { configurable: true, get: () => h ? "hidden" : "visible" }); document.dispatchEvent(new Event("visibilitychange")); }, h);
    const away = async () => { await vis(true); await skip(6 * 6e4); await vis(false); await page.waitForTimeout(1500); };
    await page.waitForTimeout(8500);
    await page.evaluate(() => { window.__still = 1; }); await away();
    check(await page.evaluate(() => window.__still === 1), `Nothing changed: no reload after 5+ min away (asked the server ${asked} times)`);
    check(asked < 4, "Checking costs one request, not one per file");
    at += 36e5; await away();
    /* The reload waits on a HEAD request, so on a slow machine it can still be under way here: wait for it instead of reading mid-navigation. */
    check(await page.waitForFunction(() => !window.__still, null, { timeout: 15000 }).then(() => true, () => false), `New deploy: reloads when you come back`);
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}

export default async function () {
  try { await trial(); return 0; } catch (e) { console.log("  " + e.message); return 1; }
}
