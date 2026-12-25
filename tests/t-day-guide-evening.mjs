/* The day guide at night, on a break and on a brand new account. */
import { goTab, check } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";
import { mine, rows } from "./day-guide-seed.mjs";

export default async function () {
  let fails = 0;
  fails += await group("evening", { now: at(24, 21), mine: { ...mine, sleep: [{ id: "n", date: D(24), bed: "23:00", wake: "07:00", q: 3 }] } }, async page => {
    await goTab(page, "today"); check(await rows(page) === "sleep+ second dq", "At night, morning things like brain check drop out");
    await page.evaluate(() => { change(() => S.dg = { skip: { d: today(), k: ["second", "dq", "trait", "skills", "todos", "study"] } }); });
    check(/Before you sleep/.test(await main(page)) && await rows(page) === "refl line night", "After the day's things, the evening group comes up by itself"); await shot(page, "day-5");
    await page.evaluate(() => { change(() => S.dg = { skip: { d: "2026-12-23", k: ["second"] } }); });
    check(/ second/.test(await rows(page)), "A skip only counts for that day");
    await page.evaluate(() => { change(() => { S.breaks = [{ id: "b", kind: "vac", from: today(), to: today(), name: "" }]; }); });
    check(await page.evaluate(() => dgList().map(r => r.x.k).join(" ")) === "sleep second dq refl line", "A break day only asks for the light things");
  });
  fails += await group("new account", { now: at(24, 13) }, async page => { await goTab(page, "today"); check(!(await page.$(".dgcard")), "A brand new account gets the tour first"); });
  return fails;
}
