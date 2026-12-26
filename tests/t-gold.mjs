/* Gold collection themes: listed in their own row, apply html.gold + a metal --grad, and switching away clears both. */
import { openApp, goTab, check } from "./harness.mjs";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  try {
    await goTab(page, "settings");
    const ids = await page.$$eval(".goldtiles [data-act=theme]", b => b.map(x => x.dataset.id));
    check(ids.join() === "midas,royal,rosegold,emerald,rubygold,amethystgold,tealgold,onyxgold,whitegold,coppergold,saffrongold,midnightsilver,winerose,liquid,srigold", "Fifteen gold themes in the Gold collection row (" + ids + ")");
    for (const k of ids) {
      await page.click(`.goldtiles [data-id="${k}"]`); await page.waitForTimeout(120);
      const r = await page.evaluate(() => ({ gold: document.documentElement.classList.contains("gold"), grad: getComputedStyle(document.documentElement).getPropertyValue("--grad") }));
      check(r.gold && /linear-gradient\(120deg/.test(r.grad), k + " turns on gold styling with a metal gradient");
    }
    await page.click(`.tiles [data-id="ocean"]`); await page.waitForTimeout(120);
    const back = await page.evaluate(() => ({ gold: document.documentElement.classList.contains("gold"), grad: getComputedStyle(document.documentElement).getPropertyValue("--grad") }));
    check(!back.gold && !/120deg/.test(back.grad), "Going back to Ocean clears gold styling and restores the normal gradient");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
