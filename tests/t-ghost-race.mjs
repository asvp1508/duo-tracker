/* Race a ghost of your past self (Dec 24): this week against last week */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";
import { st, night, set, lanes } from "./ghost-race-logs.mjs";

/* Thu Dec 24, 1 PM. Last week the same point is Thu Dec 17, 1 PM. */
const week = { subjects,
  time: [st(at(8, 15), at(8, 16)), st(at(14, 15), at(14, 18)), st(at(17, 12), at(17, 14)), st(at(18, 12), at(18, 16)), st(at(21, 15), at(21, 17))],
  sets: [set(D(14)), set(D(18)), set(D(21)), set(D(23))], sleep: [night(D(15), "00:00", "06:00"), night(D(22), "23:00", "06:00")] };

export default async function () {
  let fails = 0;
  for (const [n, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("week race " + n, { now: at(24, 13), viewport, mine: week, theirs: {} }, async page => {
      const { L, R: [s, g, z] } = await lanes(page);
      check(L.kind === "week" && L.gd === D(17), "No full month yet, so it races last week, same day");
      check(Math.abs(s.ghost - 4 * 36e5) < 1e4 && s.mine === 2 * 36e5 && Math.abs(s.fin - 9 * 36e5) < 1e3, "The ghost's session is cut at this time of day");
      check(g.mine === 2 && g.ghost === 1 && g.fin === 2 && z.up === 1, "Gym days and sleep compare the same days");
      await goTab(page, "stats");
      const txt = await main(page);
      check(/ahead of last week's you/.test(txt) && /2h 00m behind/.test(txt) && /month race starts Jan 1/.test(txt), "The card says who's ahead and when the month race starts");
      check(await page.isVisible("#grCv"), "The track shows"); await page.waitForTimeout(1800); await shot(page, "race-week-" + n);
      const lit = await page.evaluate(() => { const c = document.getElementById("grCv"), d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 240 && d[i + 1] > 200) n++; return n; });
      check(lit > 20, "The lights are drawn");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing runs off the side");
    });
  fails += await group("nothing to race", { now: at(24, 13), mine: { subjects }, theirs: {} }, async page => {
    await goTab(page, "stats"); check(/Once you have a full week of logs/.test(await main(page)), "New people are told when it starts");
  });
  return fails;
}
