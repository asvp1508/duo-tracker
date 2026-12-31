/* A morning note is the very first thing on Today, also days later and with everything still to log (Dec 31) */
import { goTab, check, ME } from "./harness.mjs";
import { at, shot, group } from "./dec-days.mjs";
import { mine } from "./clean-seed.mjs";
import { her } from "./must-log-her.mjs";
const words = "Good morning! This is a made-up note, just to show how it looks. Hope today is a good one. Drink some water, eat something real, and text me when you're up.";
const care = [{ id: "a", to: ME.uid, text: "an older note", gentle: false, at: at(24, 18) }, { id: "m", to: ME.uid, text: words, gentle: false, at: at(31, 0, 15), mo: "2026-12-31" }];

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["phone", { width: 390, height: 844 }], ["laptop", { width: 1280, height: 860 }]]) for (const [when, now] of [["6am", at(31, 6, 5)], ["days-later", at(35, 11)]])
    fails += await group(`note on top ${name} ${when}`, { now, mine: { ...mine, subjects: [], events: [], sleep: [] }, theirs: { care }, viewport }, async page => {
      const pic = n => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/top-${name}-${when}-${n}.png` }) : null;
      await page.waitForTimeout(process.env.SHOTS ? 4000 : 0); /* the "Passcode saved" message is gone */
      await her(page); await goTab(page, "today"); await page.evaluate(() => mlShut());
      const over = () => page.evaluate(() => { const T = e => e.getBoundingClientRect().top, vis = e => e.getClientRects().length; const e = [...document.querySelectorAll("#cnBar,#mlBar,#main .card")].filter(vis).sort((a, b) => T(a) - T(b))[0]; return e.id || e.className; });
      check(await over() === "cnBar", "Closed, the bar is first"); await pic("1-closed");
      await page.evaluate(() => { lsSet(".mlNext", 0); mlTick(); });
      check(await page.isVisible("#mlSheet .mlnote"), "The full-screen logging list has it on top"); await pic("list");
      await page.click("#mlSheet .mlnote"); await page.waitForTimeout(process.env.SHOTS ? 1800 : 300);
      check(/card care/.test(await over()) && await page.textContent("#main .care-x") === words, "Opened, the note is above everything on Today"); await pic("2-open");
      await page.evaluate(() => { lsSet(".mlNext", 0); mlTick(); });
      check(!await page.$("#mlSheet"), "Nothing pops up over it while it's being read");
      await page.evaluate(() => { cnRead = 0; mlTick(); }); check(await page.$("#mlSheet"), "The logging list comes back after 5 minutes");
      await page.evaluate(() => mlShut()); check(await page.evaluate(() => document.querySelector("#main").firstElementChild.matches(".care")), "The note is still first on Today");
      await page.click('[data-act="careGone"][data-id="m"]'); await page.waitForTimeout(200);
      check(await page.textContent("#main .care-x") === "an older note", "Removing it brings back the one before");
    });
  return fails;
}
