/* Living worlds: ten more moving-background themes in their own row; each builds its layer, and Code rain fills its columns with glyphs. */
import { openApp, goTab, check } from "./harness.mjs";
const KEYS = "storm,code,fireflies,frost,dunes,sumi,lamp,tide,lanterns,mandala";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  try {
    await goTab(page, "settings");
    const ids = await page.$$eval(".lwtiles [data-act=theme]", b => b.map(x => x.dataset.id));
    check(ids.join() === KEYS, "Ten themes in the Living worlds row (" + ids + ")");
    for (const k of ids) {
      await page.click(`.lwtiles [data-id="${k}"]`); await page.waitForTimeout(120);
      const r = await page.evaluate(() => ({ fx: document.documentElement.dataset.fx, kids: document.querySelector("#fx")?.children.length || 0, row: getComputedStyle(document.documentElement).getPropertyValue("--row") }));
      check(r.fx === k && r.kids > 1 && !r.row, k + " shows its moving background (" + r.kids + " parts)");
    }
    await page.click(`.lwtiles [data-id="code"]`); await page.waitForTimeout(120);
    check(await page.evaluate(() => [...document.querySelectorAll("#fx .col")].every(c => c.textContent.length >= 14)), "Code rain columns are filled with glyphs");
    await page.click(`.lwtiles [data-id="mandala"]`); await page.waitForTimeout(120);
    check(await page.evaluate(() => document.querySelectorAll("#fx .mand svg path").length > 50 && document.documentElement.classList.contains("gold")), "Golden mandala draws its SVG and gets gold buttons");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
