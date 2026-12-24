/* Muscle recovery colours on the Gym tab (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";
let n = 0;
const sets = (d, ex, k, part) => Array.from({ length: k }, () => ({ id: "g" + n++, date: D(d), ex, w: 60, r: 8, ...(part ? { part } : {}) }));

export default async function () {
  let fails = 0;
  const mine = {
    subjects, sets: [...sets(23, "Bench press", 10, "Chest"), ...sets(22, "Squat", 10, "Legs"), ...sets(24, "Bicep curl", 3, "Arms"), ...sets(18, "Barbell row", 12, "Back")],
    moves: [{ id: "m1", date: D(23), kind: "cardio", type: "Run", min: 30, int: "Moderate" }]
  };
  fails += await group("recovery", { now: at(24, 13), mine, theirs: {} }, async page => {
    const st = await page.evaluate(() => Object.fromEntries(Object.entries(recovery(S)).map(([m, r]) => [m, r.state])));
    check(st.chest === "red" && st.back === "green", "Ten sets yesterday is red, a big day last week is green");
    check(st.triceps === "yellow" && st.shoulders === "yellow", "Helper muscles count half");
    check(st.glutes === "yellow" && st.quads === "red" && st.calves === "green" && st.biceps === "yellow", "Heavy legs two days ago are yellow, and red where yesterday's run added to it");
    const [names, moves, again] = await page.evaluate(() => {
      const t = today(), mk = (d, ex, k) => Array.from({ length: k }, () => ({ date: d, ex })), f = (sets, moves = []) => recovery({ ...blank(), sets, moves });
      return [["Leg curl", "Tricep kickback", "Back squat", "Hanging leg raise", "Chest supported row", "Incline curl", "Close grip bench"].map(ex => rcExMuscles({ ex })[0][0]).join(),
        f([], [{ date: t, type: "Walk", min: 90 }, { date: t, type: "Climbing", min: 60, int: "Hard" }]), f([...mk(addDays(t, -1), "Crunches", 5), ...mk(t, "Crunches", 5)]).core.left];
    });
    check(names === "hams,triceps,quads,core,back,biceps,triceps", "Exercises go to the right muscle");
    check(moves.back.state === "red" && moves.quads.state === "green", "Hard climbing counts, walking doesn't");
    check(again === 3, "Training a tired muscle again adds to the wait");
    await goTab(page, "gym"); await shot(page, "gym-laptop");
    check(/Chest10 sets yesterday\. Ready Saturday\./.test(await main(page)), "The card says why and when it's ready");
    await page.click('[data-act="gymPart"][data-id="Chest"]');
    check(/10 sets yesterday/.test(await page.textContent(".rchint")), "Picking a tired body part tells you before you log");
    await page.click('[data-act="gymPart"][data-id="Back"]'); check(!(await page.$(".rchint")), "A ready one says nothing");
  });
  fails += await group("recovery on a phone", { now: at(24, 13), viewport: { width: 390, height: 844 }, mine, theirs: {} }, async page => {
    await goTab(page, "gym"); await page.click('[data-act="gymPart"][data-id="Arms"]'); await shot(page, "gym-phone-log");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing sticks out sideways");
    check(!(await page.isVisible(".rccard")) && await page.isVisible(".gparts .rcdot.red"), "Log keeps the dots, the body has its own section");
    await page.click('.phtabs [data-ph="1"]'); check(await page.isVisible(".rccard"), "Recovery opens from its button"); await shot(page, "gym-phone");
  });
  fails += await group("recovery with nothing logged", { now: at(24, 13), mine: { subjects }, theirs: {} }, async page => {
    await goTab(page, "gym"); check(/Everything/.test(await page.textContent(".rclist")), "With nothing logged everything is ready");
  });
  return fails;
}
