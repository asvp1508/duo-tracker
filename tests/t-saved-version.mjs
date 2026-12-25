/* Opening the app twice asks the server for the page only (sw-app.js keeps the rest), a deploy still shows up on the very next
   open, and the app opens from the saved copy when the wifi is dead or crawling. */
import { createRequire } from "node:module";
import { serve } from "./server.mjs";
import { check } from "./harness.mjs";

const { chromium } = createRequire(import.meta.url)("playwright");
const code = L => L.filter(p => /\/(js|css)\//.test(p)).length;

export default async function () {
  const site = { at: Date.parse("2026-12-20T10:00:00Z"), slow: 0, down: false, seen: [] }, srv = await serve(site);
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  try {
    const page = await browser.newPage(), url = `http://127.0.0.1:${srv.address().port}/`;
    const open = async () => {
      site.seen = []; const t = Date.now();
      await page.goto(url, { waitUntil: "commit" }); await page.waitForFunction(() => window.duoLoaded === true, null, { timeout: 20000 });
      const ms = Date.now() - t; await page.waitForTimeout(500); return ms;
    };
    const sets = () => page.evaluate(async () => (await caches.keys()).filter(k => k.startsWith("duo-app-")));
    await open();
    await page.evaluate(async () => { await navigator.serviceWorker.register("sw.js"); await navigator.serviceWorker.ready; if (!navigator.serviceWorker.controller) await new Promise(r => navigator.serviceWorker.addEventListener("controllerchange", r)); });
    await open();
    check(code(site.seen) > 400, "First open with the saver on fetches every file: " + code(site.seen));
    site.slow = 120; const ms = await open();
    check(code(site.seen) === 0, `Second open fetches no js or css files (took ${ms} ms)`);

    site.slow = 0; site.at += 3600e3; await open();
    check(code(site.seen) > 400, "After a deploy the next open fetches every file fresh");
    await open();
    check(code(site.seen) === 0 && (await sets()).join() === "duo-app-" + site.at, "Then it's saved again and the old set is gone");

    site.down = true; await open();
    check(true, "Opens with no connection at all");
    site.down = false; site.at += 3600e3; site.slow = 9000; const crawl = await open();
    check(crawl < 6000, `Crawling wifi: opens the saved version after a few seconds (${crawl} ms)`);
    return 0;
  } catch (e) { console.log("  " + e.message); return 1; } finally { await browser.close(); srv.close(); srv.closeAllConnections(); }
}
