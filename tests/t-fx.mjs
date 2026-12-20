/* Showpiece collection: ten themes in their own row, each builds its moving background once, re-renders don't rebuild it, and switching away removes it. */
import { openApp, goTab, check } from "./harness.mjs";
const KEYS = "nebula,synth,borealis,cyber,holo,chrome,lava,abyss,hanami";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  try {
    await goTab(page, "settings");
    const ids = await page.$$eval(".fxtiles:not(.lwtiles):not(.shtiles) [data-act=theme]", b => b.map(x => x.dataset.id));
    check(ids.join() === KEYS, "Nine themes in the Showpiece row (" + ids + ")");
    const main = await page.$$eval(".tiles:not(.fxtiles):not(.goldtiles) [data-act=theme]", b => b.map(x => x.dataset.id));
    check(!main.some(k => KEYS.split(",").includes(k)), "Showpiece themes aren't repeated in the main row");
    for (const k of ids) {
      await page.click(`.fxtiles [data-id="${k}"]`); await page.waitForTimeout(120);
      const r = await page.evaluate(() => ({ fx: document.documentElement.dataset.fx, on: document.documentElement.classList.contains("fx"), layer: document.querySelectorAll("#fx").length, kids: document.querySelector("#fx")?.children.length || 0 }));
      check(r.fx === k && r.on && r.layer === 1 && r.kids > 1, k + " shows its moving background (" + r.kids + " parts)");
    }
    await page.evaluate(() => document.querySelector("#fx").dataset.mark = "1");
    await goTab(page, "today"); await goTab(page, "settings");
    check(await page.evaluate(() => document.querySelector("#fx")?.dataset.mark === "1"), "Switching tabs keeps the same background (no rebuild)");
    await page.click(`.fxtiles [data-id="holo"]`); await page.waitForTimeout(120);
    check(await page.evaluate(() => document.documentElement.classList.contains("gold")), "Hologram gets the metal buttons");
    await page.click(`.tiles [data-id="ocean"]`); await page.waitForTimeout(120);
    const back = await page.evaluate(() => ({ fx: document.documentElement.dataset.fx, on: document.documentElement.classList.contains("fx"), gold: document.documentElement.classList.contains("gold"), layer: !!document.querySelector("#fx") }));
    check(!back.fx && !back.on && !back.gold && !back.layer, "Going back to Ocean removes the background and metal styling");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
