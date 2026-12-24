/* Sleep debt and the consistency score (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";

export default async function () {
  let fails = 0;
  const sleep = [18, 19, 20, 21, 22, 23, 24].map((d, i) => ({ id: "z" + d, date: D(d), bed: i % 2 ? "23:50" : "00:10", wake: "06:00", q: 3 }));
  fails += await group("sleep debt", { now: at(24, 13), viewport: { width: 390, height: 844 }, mine: { subjects, sleep }, theirs: {} }, async page => {
    const s = await page.evaluate(() => sleepDebt());
    check(Math.abs(s.debt - (4 * (8 - 35 / 6) + 3 * (8 - 37 / 6))) < .01, "Debt adds up what's under your own target");
    check(s.db < .4 && s.score > 90, "Bedtimes either side of midnight count as close together");
    const [paid, one] = await page.evaluate(() => {
      const n = (date, bed, wake) => ({ date, bed, wake }), f = sleep => sleepDebt({ sleep, sleepGoal: 8 }).debt;
      return [f([n("2026-12-22", "00:00", "06:00"), n("2026-12-23", "00:00", "10:00"), n("2026-12-24", "00:00", "07:00")]), f([n("2026-12-24", "00:00", "08:00")])];
    });
    check(paid === 1 && one === 0, "Extra sleep pays debt back, and nights not logged aren't zero sleep");
    await goTab(page, "today"); check(/heading for a crash/.test(await main(page)), "Today warns at 10+ hours of debt"); await shot(page, "crash-phone");
    await goTab(page, "sleep"); await page.click('.phtabs [data-ph="1"]'); await shot(page, "sleep-phone");
    check(await page.isVisible(".sdebt"), "On a phone it's in Sleep → This week");
  });
  return fails;
}
