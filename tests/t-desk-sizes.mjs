/* Desk mode fits every screen */
import { check } from "./harness.mjs";
import { at, D, shot, group } from "./dec-days.mjs";
import { base } from "./desk-seed.mjs";

/* nothing off screen, nothing on top of anything else */
const layout = page => page.evaluate(() => { const box = q => document.querySelector("#desk " + q).getBoundingClientRect(), L = [".dkdial", ".dkinfo", ".dkglass"].map(box);
  const out = [...document.querySelectorAll("#desk .dkinfo *,#desk .dkdial,#desk .dkglass")].filter(e => { const r = e.getBoundingClientRect(); return r.width && (r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1); }).map(e => e.className || e.tagName);
  const hit = L.some((a, i) => L.some((b, j) => j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1));
  return { out, hit }; });

export default async function () {
  let fails = 0;
  for (const [n, w, h] of [["portrait", 390, 844], ["small", 360, 640], ["small-land", 640, 340], ["laptop", 1440, 900], ["tablet", 820, 1180]])
    fails += await group("desk " + n, { now: at(24, 12, 48), viewport: { width: w, height: h }, mine: { ...base, timer: { cat: "Study", subjectId: "s1", start: at(24, 11, 40), method: "deep" }, todos: [{ id: "t1", text: "Write the first full draft of the comparative government essay", due: D(23), subjectId: "s1" }] } }, async page => {
      await page.addStyleTag({ content: "#desk *{font-family:'DejaVu Sans',Verdana,sans-serif!important}" }); /* a wide font, so there is room to spare on any phone */
      await page.evaluate(() => openDesk()); await page.waitForTimeout(1500); await shot(page, "desk-" + n);
      const r = await layout(page); check(!r.out.length && !r.hit, "Everything fits and nothing overlaps " + JSON.stringify(r));
    });
  return fails;
}
