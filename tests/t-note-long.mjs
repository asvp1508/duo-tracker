/* Notes and morning notes have no character limit: nothing is cut, on the way in or when it's shown (Dec 31) */
import { goTab, check, ME } from "./harness.mjs";
import { at, group } from "./dec-days.mjs";
const long = "Read this slowly. ".repeat(300) + "THE END"; /* 5,407 characters */

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("long note " + name, { now: at(31, 21), mine: {}, theirs: { care: [{ id: "x", to: ME.uid, text: long + "w".repeat(400), gentle: false, at: at(31, 20) }] }, viewport }, async page => {
      const type = async (sel, t) => { await page.focus(sel); await page.evaluate(t => document.execCommand("insertText", false, t), t); };
      const last = () => page.evaluate(() => (S.care || []).at(-1)?.text), wide = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
      await goTab(page, "today"); if (name === "phone") await page.click('[data-act="moWrite"]');
      await type('[data-form="moNote"] textarea', long);
      check(await page.evaluate(() => document.querySelector('[data-form="moNote"] textarea').offsetHeight) > 150, "The box grows with the note");
      await page.click('[data-form="moNote"] button.go'); await page.waitForTimeout(200);
      check(await last() === long, "A long morning note is kept whole");
      await page.click("#cnBar button"); await page.waitForTimeout(200);
      check(/THE END/.test(await page.textContent(".care-x")) && await wide(), "A long note shows whole and fits the screen");
      await goTab(page, "duo"); await page.evaluate(() => { const s = document.querySelector('[data-form="care"] textarea'); s.scrollIntoView(); });
      const box = '[data-form="care"] textarea';
      if (await page.isVisible(box)) { await type(box, long + "!"); await page.click('[data-form="care"] button.go'); await page.waitForTimeout(200); check(await last() === long + "!", "So is a normal note"); }
      const n = await page.evaluate(() => { const n = S.care.length; FORMS.care({ to: buddyIds()[0], text: "x".repeat(50001) }); return S.care.length - n; });
      check(n === 0, "Something book-sized is refused, not cut");
    });
  return fails;
}
