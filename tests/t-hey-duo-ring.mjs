/* The "hey Duo" ring sits on the mic button in every look (Dec 26: in the clean look it stretched round the whole window) */
import { check } from "./harness.mjs";
import { at, subjects, group } from "./dec-days.mjs";
export default async function () {
  let fails = 0;
  for (const look of ["clean", "full", "classic"]) for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }])
    fails += await group(`hey duo ring ${look} ${viewport.width}`, { now: at(24, 13), mine: { subjects, look }, theirs: {}, viewport }, async page => {
      const r = await page.evaluate(() => { HW.rec = { abort() {} }; hwDot(); const b = document.getElementById("voBtn"), c = getComputedStyle(b), box = b.getBoundingClientRect(); return { clean: document.body.classList.contains("clean"), w: box.width, ring: c.outlineStyle + c.outlineWidth, extra: getComputedStyle(b, "::after").content }; });
      check(r.clean === (look === "clean") && r.w > 30 && r.w < 80 && r.ring === "solid2px" && r.extra === "none", "Ring is the button's own outline");
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/ring-${look}-${viewport.width}.png` });
    });
  return fails;
}
