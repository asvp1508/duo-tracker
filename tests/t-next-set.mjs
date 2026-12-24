/* Next set: the weight and reps to try on the Gym tab (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, shot, group } from "./dec-days.mjs";
let n = 0;
const day = (d, ex, w, ...reps) => reps.map(r => ({ id: "n" + n++, date: D(d), ex, w, r }));

export default async function () {
  let fails = 0;
  const mine = { subjects, unit: "lb", sets: [...day(20, "Bench press", 45, 10), ...day(20, "Bench press", 135, 9, 8, 7)] };
  fails += await group("next set", { now: at(24, 13), viewport: { width: 390, height: 844 }, mine, theirs: {} }, async page => {
    const ask = (ex, ...sets) => page.evaluate(([ex, sets]) => { const N = nextSet({ ...blank(), unit: "lb", sets }, ex); return N && N.w + "x" + N.r; }, [ex, sets.flat()]);
    check(await ask("Squat", day(20, "Squat", 225, 12, 12, 12)) === "235x8", "Every set at the top of the range adds weight");
    check(await ask("Squat", day(20, "Squat", 225, 12, 10)) === "225x12", "One set short keeps the weight");
    check(await ask("squat ", day(20, "Squat", 225, 5, 5), day(24, "Squat", 225, 6)) === "225x6", "The second set follows the second set last time");
    check(await ask("Squat", day(20, "Squat", 225, 10, 10), day(24, "Squat", 135, 5), day(24, "Squat", 225, 8)) === "225x8", "Warm-ups don't count, and it never asks for more than you just did");
    check(await ask("Squat", day(23, "Squat", 225, 8, 8, 8, 8)) === "225x9" && await ask("Squat", day(23, "Squat", 225, ...Array(10).fill(8))) === "225x8", "A muscle still in the red only matches last time");
    check(await ask("Squat", day(1, "Squat", 200, 8)) === "180x8", "After three weeks off it starts 10% lighter");
    check(await ask("Pull-ups", day(20, "Pull-ups", 0, 8)) === "0x9" && await ask("Squat") === null, "Bodyweight adds a rep, and nothing logged means no guess");
    await goTab(page, "gym");
    check(/135 lb × 10/.test(await page.textContent(".nsbox")), "It shows under the exercise"); await shot(page, "next-phone");
    await page.click('[data-act="nsUse"]'); await page.click('[data-form="set"] button.go'); await page.waitForTimeout(200);
    check(await page.evaluate(() => S.sets.some(s => s.date === today() && s.w === 135 && s.r === 10)), "Use it fills the form and logs");
    check(/Next set135 lb × 9/.test(await page.textContent(".nsbox")), "Then it moves on to the next set");
    await page.fill('[data-form="set"] [name="ex"]', "Something new"); check(!(await page.$(".nsbox")), "A new exercise has no suggestion yet");
  });
  return fails;
}
