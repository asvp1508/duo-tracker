/* Phone sections (Dec 21): long tabs split up, nothing wider than the screen, and a redraw doesn't move the page. */
import { openApp, goTab, check } from "./harness.mjs";
import { mine, extra } from "./phone-seed.mjs";
const TABS = ["today", "todo", "calendar", "study", "cards", "grades", "college", "time", "food", "gym", "sleep", "duo", "chat", "dharma", "goals", "skills", "money", "reflect", "stats", "coach", "settings"];
const box = (page, q) => page.evaluate(q => { const e = document.querySelector(q); if (!e || !e.getClientRects().length) return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; }, q);


export default async function () {
  let fails = 0;
  const { page, errors, done } = await openApp({ mine, theirs: { ...mine, nick: "Dhiya" }, extra, viewport: { width: 360, height: 740 } });
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("sizes", async () => {
    const wide = [], tall = [];
    for (const t of TABS) { await goTab(page, t);
      const secs = await page.$$eval(".phtabs button", L => L.map(b => b.dataset.ph));
      for (const s of secs.length ? secs : [""]) { if (s) await page.click(`[data-ph="${s}"]`);
        const r = await page.evaluate(() => ({ h: document.documentElement.scrollHeight / innerHeight, w: Math.max(0, ...[...document.querySelectorAll("#main>*,#main .card,.top>*,.phtabs")].map(e => e.getBoundingClientRect().right)), any: [...document.querySelectorAll("#main .card")].some(c => c.getClientRects().length) }));
        if (r.w > 361 || !r.any) wide.push(t + s); if (r.h > 3.4) tall.push(`${t} ${s}: ${r.h.toFixed(1)}`); } }
    check(!wide.length, "Nothing is wider than the screen, no section is empty " + wide);
    check(!tall.length, "No section is longer than about 3 screens " + tall);
  });
  await run("jumps", async () => {
    await goTab(page, "calendar"); await page.evaluate(() => ACT.evEdit("e14")); await page.waitForTimeout(100);
    check(await box(page, '[data-form="evEdit"]'), "Editing a date opens the section it's in");
    await goTab(page, "study"); await page.evaluate(() => scrollTo(0, 300)); await page.waitForTimeout(50);
    const at = () => page.evaluate(() => [...document.querySelectorAll("#main h2")].find(h => /study first/.test(h.textContent)).getBoundingClientRect().top), y = await at();
    await page.evaluate(() => { const f = catchUpBanner; catchUpBanner = () => '<section class="card" style="height:180px">Something new</section>'; render(); catchUpBanner = f; });
    check(Math.abs(await at() - y) < 3, "A card showing up above doesn't push what you're reading");
  });
  await run("hidden pictures", async () => {
    await goTab(page, "duo"); for (const i of [1, 2, 0, 3]) { await page.click(`[data-ph="${i}"]`); await page.waitForTimeout(120); await page.evaluate(() => render()); await page.waitForTimeout(120); }
    await page.click('[data-ph="0"]'); await page.waitForTimeout(200);
    check(await page.evaluate(() => document.getElementById("pondCv").width > 300), "Switching sections with the pond hidden is safe, and it draws again when it's back");
  });
  await run("laptop", async () => {
    await page.setViewportSize({ width: 1280, height: 860 }); await page.waitForTimeout(200); await goTab(page, "calendar");
    check(!(await page.$(".phtabs")) && !(await page.$(".ph-off,.ph-cut")), "Laptops keep the full page");
    check(errors.length === 0, "no script errors " + errors.join("\n"));
  });
  await done(); return fails;
}
