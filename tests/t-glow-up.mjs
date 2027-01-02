/* Workouts and sleep that come over from the Glow-Up app */
import { check, goTab } from "./harness.mjs";
import { at, D, main, group } from "./dec-days.mjs";

const put = (page, doc) => page.evaluate(d => rfCol().doc("glow-duo").set(d), doc);
const S = page => page.evaluate(() => ({ moves: S.moves, sleep: S.sleep }));

export default async function () {
  const mine = { sleep: [{ id: "mine0001", date: D(22), bed: "22:00", wake: "06:00", q: 4 }] };
  return await group("glow-up", { now: at(24, 18), mine, theirs: {} }, async page => {
    const doc = { v: 1, on: 1, updated: 1, workouts: { [D(23)]: { w: "A", mins: 31 }, [D(1)]: { w: "B", mins: 30 } },
      nights: { [D(22)]: { bed: "23:30", wake: "07:00" }, [D(24)]: { bed: "23:10", wake: "06:45" }, [D(21)]: { bed: "late", wake: "07:00" } } };
    await put(page, { ...doc, on: 0 }); await page.waitForTimeout(200);
    check(!(await S(page)).moves.length, "Nothing comes in while the switch is off");
    await put(page, doc); await page.waitForFunction(() => S.moves.length);
    let s = await S(page);
    check(s.moves.length === 1 && s.moves[0].type === "Workout A" && s.moves[0].min === 31, "A recent workout comes in, and an old one doesn't");
    check(s.sleep.length === 2 && s.sleep.find(e => e.date === D(22)).bed === "22:00", "A night already in Duo stays as it was, and a broken one is skipped");
    await goTab(page, "gym"); check(/Workout A/.test(await main(page)) && /31 min/.test(await main(page)), "It shows on the Gym tab");
    await put(page, { ...doc, updated: 2 }); await page.waitForTimeout(200);
    check((await S(page)).moves.length === 1, "It never comes in twice");
    await page.evaluate(() => ACT.delMove("glow-w-2026-12-23")); await put(page, { ...doc, updated: 3 }); await page.waitForTimeout(200);
    check(!(await S(page)).moves.length, "One you delete doesn't come back");
    check((await page.evaluate(() => rfCol().doc("glow-duo").get().then(d => d.data().updated))) === 3, "Duo never writes to Glow-Up's document");
  });
}
