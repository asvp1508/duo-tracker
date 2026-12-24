/* Brain check rules: what counts, devices kept apart, the daily cap, the app lock, and the phone layout (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, subjects, main, shot, group } from "./dec-days.mjs";
import { run, sleep, brain, pic, play } from "./brain-seed.mjs";

export default async function () {
  let fails = 0;
  fails += await group("rules", { now: at(24, 9), viewport: { width: 390, height: 844 }, mine: { subjects, sleep: [], brain: [] }, theirs: {} }, async page => {
    await goTab(page, "today"); check(!/Brain check/.test(await main(page)), "Not on Today before sleep is logged");
    await goTab(page, "sleep"); await page.click('[data-act="brcOpen"]'); await page.waitForTimeout(300); await pic(page, "intro-phone");
    await page.click("#bc .go"); await play(page, 5e3, 250, true);
    check(/Not counted/.test(await page.textContent("#bc")) && await page.evaluate(() => !(S.brain || []).length), "Too few taps isn't scored or saved");
    const o = await page.evaluate(() => {
      const mk = (d, ms, k) => ({ d, at: Date.parse(d + "T14:00:00Z"), ms, f: ms, sl: 0, e: 0, n: 9, k }), T = today();
      const X = { brain: [21, 22, 23].map(i => mk("2026-12-" + i, 300, "t")).concat(mk("2026-12-23", 200, "m")), sleep: [], sleepGoal: 8 };
      const j = brcJudge(mk(T, 270, "t"), X), l = brcJudge(mk(T, 270, "m"), X);
      for (let i = 0; i < 5; i++) brcSave({ ...mk(T, 300 + i, "t"), at: Date.now() + i });
      return { j, l, n: S.brain.length, miss: brcScore([200, 210, 220, 230, 240, 1500, 1500], 0), few: brcScore([200, 1500, 1500, 1500, 1500, 1500], 0) };
    });
    check(o.j.w === "sharp" && o.l.need === 2, "Phones and laptops are never compared with each other");
    check(o.n === 3 && o.miss.sl === 2 && o.few === null, "At most 3 saves a day, and missed suns count as zoned out");
    await page.waitForTimeout(650); await page.click('#bc .go'); await page.evaluate(() => { brcG.t0 -= 29e3; brcG.taps = [250, 260, 270, 280, 290, 300]; brcG.touch = 6; brcG.due = 9e9; });
    await page.waitForSelector("#bc .brcbig"); await page.waitForTimeout(700); await pic(page, "result-phone");
    await page.evaluate(() => { rlOpen = false; render(); }); check(!await page.$("#bc"), "It closes when the app locks");
  });
  fails += await group("phone chart", { now: at(24, 9), viewport: { width: 390, height: 844 }, mine: { subjects, sleep, brain: brain.concat(run(24, 335)) }, theirs: {} }, async page => {
    await goTab(page, "sleep"); await page.click(".brccard summary"); await shot(page, "sleep-phone");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing runs off the side of a phone");
  });
  return fails;
}
