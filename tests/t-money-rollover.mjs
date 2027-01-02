/* Money: what's left in December starts January, until a month is switched off */
import { goTab, check } from "./harness.mjs";
import { group, main, shot } from "./dec-days.mjs";
const now = new Date(2027, 0, 10, 12).getTime();
const m = (id, date, amt, got) => ({ id, date, amt, in: !!got, cat: "other", note: "" });
const money = [m("a", "2026-11-05", 30), m("b", "2026-12-28", 50, true), m("c", "2026-12-30", 9.9), m("d", "2027-01-03", 15)];
const roll = (page, ym) => page.evaluate(k => mRoll(k), ym);
const last = page => page.textContent(".mtop div:last-child");

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 375, height: 760 }]])
    fails += await group(name, { now, viewport, mine: { money } }, async page => {
      await goTab(page, "money"); let t = await main(page);
      check(/Roll over \$40\.10 from December/.test(t) && /You have\$25\.10/.test(await last(page)), "December's money is in January by itself, and an overspent November isn't held against it");
      check(/Money in\$0/.test(t), "It isn't counted as January money in");
      check(/\$25\.10 left rolls into February/.test(t), "It says what goes to February");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing runs off the side");
      await shot(page, "money-" + name);
      await page.click('[data-act="mSolo"][data-id="1"]');
      check(/Net-\$15/.test(await last(page)), "January only leaves December out"); await shot(page, "money-solo-" + name);
      await page.click('[data-act="mSolo"][data-id=""]');
      check((await roll(page, "2027-04")).carry === 25.1, "It keeps rolling through months with nothing logged");
      await page.click('[data-act="mRoll"]');
      check(/Net-\$15/.test(await last(page)) && /January starts at \$0/.test(await main(page)), "Switched off, January starts at $0"); await shot(page, "money-off-" + name);
      check((await roll(page, "2027-02")).carry === 0 && (await page.evaluate(() => S.money.length)) === 4, "Later months don't get it back, and no entry changed");
      await page.click('[data-act="mMonth"][data-id="2026-12"]');
      check(/January starts without the \$40\.10 left here/.test(await main(page)), "December says it isn't passed on");
      await page.click('[data-act="mMonth"][data-id="2027-01"]'); await page.click('[data-act="mRoll"]');
      check(/You have\$25\.10/.test(await last(page)), "Switched back on, it returns");
      await page.evaluate(() => { S.budget = 100; render(); });
      check(/Left in budget\$85/.test(await last(page)) && /= \$25\.10/.test(await main(page)), "A budget stays separate from the rollover");
    });
  fails += await group("empty", { now, mine: {} }, async page => { await goTab(page, "money"); check(!(await page.$(".mroll")), "Nothing extra shows before there's money"); });
  return fails;
}
