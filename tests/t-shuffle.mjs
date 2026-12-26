/* Surprise me: picks a theme from the chosen pool by the 30-minute clock, "Next theme now" moves on without repeats, picking a theme by hand turns it off. */
import { openApp, goTab, check, unlock } from "./harness.mjs";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  const cur = () => page.evaluate(() => localStorage.getItem("duoTracker.theme"));
  const rowOf = k => page.evaluate(k => { const b = document.querySelector(`[data-act=theme][data-id="${k}"]`); return b ? (b.closest(".lwtiles") ? "living" : b.closest(".krtiles") ? "krishna" : b.closest(".sttiles") ? "studio" : b.closest(".odtiles") ? "odyssey" : b.closest(".shtiles") ? "infinity" : b.closest(".goldtiles") ? "gold" : "main") : "none"; }, k);
  try {
    await goTab(page, "settings");
    await page.click('.shufb[data-id="moving"]'); await page.waitForTimeout(150);
    const k1 = await cur(), txt = await page.$eval(".shuf", e => e.innerText);
    check(["living", "infinity", "odyssey", "krishna", "studio", "gold"].includes(await rowOf(k1)) && await page.evaluate(() => document.documentElement.dataset.fx) === k1, "Every moving theme: switched to a moving theme (" + k1 + ")");
    check(/next one in \d+ min/.test(txt) && await page.$eval('.shufb[data-id="moving"]', b => b.getAttribute("aria-pressed")) === "true", "Card shows the pool, current theme and minutes until the next");
    const seq = [k1];
    for (let i = 0; i < 14; i++) { await page.click('[data-act="shuffleNext"]'); await page.waitForTimeout(80); seq.push(await cur()); }
    check(seq.every((k, i) => i === 0 || k !== seq[i - 1]), "Next theme now always changes it, never the same twice in a row");
    check(new Set(seq).size >= 7, "Moves around the pool (" + new Set(seq).size + " different in 15)");
    await page.click('.shufb[data-id="living"]'); await page.waitForTimeout(150);
    check(await rowOf(await cur()) === "living", "Mandalas pool only picks Mandala collection themes");
    await page.reload(); await unlock(page); await page.waitForSelector("#tabs [data-tab]"); await goTab(page, "settings");
    check(await page.$eval('.shufb[data-id="living"]', b => b.getAttribute("aria-pressed")) === "true", "Setting is remembered after reload");
    await page.click('.lwtiles [data-id="yantra"]'); await page.waitForTimeout(150);
    check(await cur() === "yantra" && await page.$eval('.shufb[data-id=""]', b => b.getAttribute("aria-pressed")) === "true", "Tapping a theme turns Surprise me off and keeps that theme");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
