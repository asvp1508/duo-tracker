/* Day in sand (Dec 24): today's logs become one unbroken run of time, and the hourglass opens over the Time tab. */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
const t = (id, cat, a, b, subjectId = "") => ({ id, cat, subjectId, start: a, end: b });
const noon = new Date(2026, 11, 24, 12, 0, 0, 0).getTime();
const sleep = [{ id: "n1", date: D(24), bed: "23:30", wake: "07:00", q: 4 }];

export default async function () {
  let fails = 0;
  const time = [t("a", "Class", at(24, 8), at(24, 12)), t("b", "Gym", at(24, 13), at(24, 14)), t("y", "Work", at(23, 10), at(23, 11)), { ...t("m", "Study", noon, noon + 30 * 6e4, "s1") }];
  fails += await group("sand", { now: at(24, 16), mine: { subjects, sleep, time, timer: { cat: "Study", subjectId: "s1", start: at(24, 15) } }, theirs: {} }, async page => {
    const r = await page.evaluate(() => { const d = sandDay(S), m = {}; for (const x of sandTotals(d)) m[x.k || "none"] = Math.round(x.ms / 6e4); return { m, gone: d.now - d.from, sum: d.runs.reduce((a, x) => a + x.b - x.a, 0), touch: d.runs.every((x, i) => !i || x.a === d.runs[i - 1].b), last: d.runs[d.runs.length - 1] }; });
    check(Math.abs(r.gone - r.sum) < 1 && r.touch, "Runs touch and add up to the time that has gone");
    check(r.m.Sleep === 240, "Only the sleep after 3 AM counts for today, got " + r.m.Sleep);
    check(r.m.Class === 240 && r.m.Gym === 60 && !r.m.Work, "Today's timers count, yesterday's don't");
    check(Math.abs(r.m.Study - 90) <= 1, "The running timer and hand-typed time both count, got " + r.m.Study);
    check(r.last.run && r.last.sub === "Calculus", "The running timer is what's falling now");
    const v = await page.evaluate(() => { const V = f => sandVolume(sandTip(f), true, SAND_SLOPE) + sandVolume(sandTop(f).h, false, sandTop(f).s); return [.05, .3, .6, .95].map(V); });
    check(v.every(x => Math.abs(x - v[0]) < .004), "No sand is lost between top and bottom");
    await goTab(page, "time"); await page.click('[data-act="sand"]');
    await page.waitForFunction(() => sandOn && sandOn.ready, null, { timeout: 60000 });
    await page.evaluate(() => sandOn.set(1, 3));
    check(/11h 00m left/.test(await page.textContent("#sand")), "Says how much of the day is left");
    const box = await page.evaluate(() => { const w = innerWidth, l = Math.min(400, w * .32); return { x: l + (w - l) / 2, y: (innerHeight - 40) / 2, k: Math.min((innerHeight - 40) / .93, (w - l) / .45) }; });
    await page.mouse.click(box.x + box.k * .03, box.y + box.k * .285); check(/Class.*8:00.*12:00/.test(await page.textContent("#hgTip")), "Tapping a layer says what it was and when");
    await page.evaluate(() => sandOn.set(.5)); check(/Back at 9:30/.test(await page.textContent("#sand")), "Dragging back shows that time");
    await page.keyboard.press("Escape"); check(!(await page.$("#sand")) && await page.isVisible('[data-act="sand"]'), "Escape closes it");
  });
  return fails;
}
