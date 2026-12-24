/* Lock-in streak (Dec 24) */
import { goTab, check, BUD } from "./harness.mjs";
import { at, subjects, main, shot, group } from "./dec-days.mjs";
const M = 6e4;
const st = (id, d, h, m, min) => ({ id, cat: "Study", subjectId: "s1", start: at(d, h, m), end: at(d, h, m) + min * M });

export default async function () {
  let fails = 0;
  const days = [21, 22, 23], timer = m => ({ cat: "Study", subjectId: "s1", start: at(24, 18, m) });
  const byHand = { id: "man", cat: "Study", subjectId: "s1", start: new Date(2026, 11, 19, 12).getTime(), end: new Date(2026, 11, 19, 13).getTime() };
  const mine = { subjects, timer: timer(5), time: [...days.map(d => st("a" + d, d, 18, 0, 40)), st("q", 20, 18, 0, 10), byHand] };
  const theirs = { nick: "Radha", subjects, timer: timer(2), time: [...days.map(d => st("b" + d, d, 18, 5, 40)), st("r", 20, 18, 0, 60), st("n", 19, 12, 5, 50)] };

  fails += await group("lock-in streak", { now: at(24, 18, 20), mine, theirs }, async page => {
    const I = await page.evaluate(b => lkInfo(b), BUD.uid);
    check(I.run === 3 && I.total === 3 && !I.done, "3 days of 25+ min count; a 10 min quit and hand-added time don't");
    await goTab(page, "today");
    check(/10 more min together makes it 4 days/.test(await main(page)), "Today counts down to today's lock-in");
    await shot(page, "together");
    let asked = 0; page.on("dialog", d => { asked++; return asked === 1 ? d.dismiss() : d.accept(); });
    await page.evaluate(() => ACT.stop());
    check(asked === 1 && await page.evaluate(() => !!S.timer), "Stopping early asks, and Cancel keeps the timer going");
    await page.evaluate(() => ACT.stop()); await page.waitForTimeout(200);
    check(asked === 2 && await page.evaluate(() => !S.timer), "Saying yes stops it");
    await goTab(page, "duo"); await shot(page, "duo");
    check(/3 days/.test(await page.textContent(".lkcard")), "Duo tab has the streak card");
    const both = await page.evaluate(b => {
      const a = lkInfo(b).run, m = S; S = buddies[b]; buddies[b] = m; delete LKM[b];
      const r = lkInfo(b).run; buddies[b] = S; S = m; delete LKM[b]; return [a, r];
    }, BUD.uid);
    check(both[0] === 3 && both[1] === 3, "Both people see the same streak");
    const pomo = await page.evaluate(() => { const m = 6e4; return lkStretches([[0, 25 * m], [30 * m, 55 * m]], [[2 * m, 27 * m], [32 * m, 57 * m]]).map(x => x.ms / m); });
    check(pomo.length === 1 && pomo[0] === 46, "Pomodoro breaks don't split a lock-in");
  });
  return fails;
}
