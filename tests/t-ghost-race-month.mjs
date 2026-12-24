/* Race a ghost of your past self (Dec 24): this month against last month */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";
import { st, night, set, lanes } from "./ghost-race-logs.mjs";

const jan = (d, h) => new Date(2027, 0, d, h, 0, 7).getTime(), J = d => "2027-01-0" + d;

export default async function () {
  let fails = 0;
  const month = { subjects, time: [st(at(7, 15), at(7, 16)), st(at(9, 15), at(9, 17)), st(at(28, 15), at(28, 17)), st(jan(2, 10), jan(2, 15))],
    sets: [set(D(8)), set(D(9)), set(J(2))], sleep: [night(D(8), "23:00", "08:00"), night(J(2), "22:00", "08:00")] };
  fails += await group("month race", { now: jan(3, 20), mine: month, theirs: {} }, async page => {
    const { L, R: [s, g, z] } = await lanes(page);
    check(L.kind === "month" && L.ga === D(7) && L.gd === D(9) && L.len === 31, "January races December, whose day 1 is its first logged day");
    check(s.ghost === 3 * 36e5 && s.mine === 5 * 36e5 && s.at === 1 && g.up === -1, "Day 3 meets day 3");
    check(z.up === 0, "Sleeping past your target doesn't win");
    await goTab(page, "stats"); check(/December you/.test(await main(page)) && /One gym day puts you level/.test(await main(page)), "It names the month and the next move"); await shot(page, "race-month");
  });
  fails += await group("ghost out of days", { now: jan(29, 20), mine: month, theirs: {} }, async page => {
    const L = await page.evaluate(() => grLap(S));
    check(L.over && L.gd === D(31), "A ghost that's out of days stays at its finish");
    await goTab(page, "stats"); check(/ghost has finished its race/.test(await main(page)), "And the card says so");
  });
  return fails;
}
