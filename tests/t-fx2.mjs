/* Mandala collection (the old Living worlds row): Code rain plus seven mandala themes. Each builds its layer, Code rain fills its
   columns with glyphs, every mandala draws two SVG layers with gold buttons, and its Settings tile shows the real drawing. */
import { openApp, goTab, check } from "./harness.mjs";
const KEYS = "code,mandala,yantra,flower,lotus,chakra,feather,metatron";
export default async function run() {
  const { page, errors, done } = await openApp({ mine: { theme: "ocean" } });
  try {
    await goTab(page, "settings");
    const ids = await page.$$eval(".lwtiles [data-act=theme]", b => b.map(x => x.dataset.id));
    check(ids.join() === KEYS, "Eight themes in the Mandala row (" + ids + ")");
    for (const k of ids) {
      await page.click(`.lwtiles [data-id="${k}"]`); await page.waitForTimeout(120);
      const r = await page.evaluate(() => ({ fx: document.documentElement.dataset.fx, kids: document.querySelector("#fx")?.children.length || 0, row: getComputedStyle(document.documentElement).getPropertyValue("--row") }));
      check(r.fx === k && r.kids > 1 && !r.row, k + " shows its moving background (" + r.kids + " parts)");
    }
    await page.click(`.lwtiles [data-id="code"]`); await page.waitForTimeout(120);
    check(await page.evaluate(() => [...document.querySelectorAll("#fx .col")].every(c => c.textContent.length >= 14)), "Code rain columns are filled with glyphs");
    for (const k of KEYS.split(",").slice(1)) {
      await page.click(`.lwtiles [data-id="${k}"]`); await page.waitForTimeout(120);
      const r = await page.evaluate(() => ({ svgs: document.querySelectorAll("#fx .mand svg:not(.halo)").length, shapes: document.querySelectorAll("#fx .mand svg *").length, blur: [...document.querySelectorAll("#fx, #fx *, .side, .chip")].some(e => { const c = getComputedStyle(e); return c.filter !== "none" || (c.backdropFilter || "none") !== "none"; }), gold: document.documentElement.classList.contains("gold") }));
      check(r.svgs === 2 && r.shapes > 30 && r.gold, k + " draws its two mandala layers (" + r.shapes + " shapes) and gets metal buttons");
      check(!r.blur, k + " has no blur to redo on every frame");
    }
    check(await page.$$eval(".lwtiles [data-act=theme]", b => b.filter(x => x.dataset.id !== "code").every(x => /svg\+xml/.test(x.style.background))), "Every mandala tile shows its real drawing");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
