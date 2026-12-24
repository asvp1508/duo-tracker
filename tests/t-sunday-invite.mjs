/* Sunday reset: which days it's offered, and the passcode lock */
import { goTab, check } from "./harness.mjs";
import { at, D, group } from "./dec-days.mjs";
import { mine, T, next } from "./sunday-seed.mjs";

export default async function () {
  let fails = 0;
  const quiet = (name, now, more, want) => group(name, { now, mine: { ...mine(), ...more } }, async page => { await goTab(page, "today"); check(!!(await page.$(".sunban")) === want, name); });
  fails += await quiet("Monday still offers a missed one", at(28, 11), {}, true);
  fails += await quiet("No invite midweek", at(23, 11), {}, false);
  const br = to => ({ breaks: [{ id: "b", kind: "vac", from: D(26), to, name: "" }] });
  fails += await quiet("No invite on a break that covers the week", at(27, 11), br("2027-01-03"), false);
  fails += await quiet("Invite is back when the break ends that week", at(27, 11), br(D(29)), true);
  fails += await group("lock", { now: at(27, 11), mine: mine() }, async page => {
    await page.click('[data-act="sunOpen"]'); await next(page); await page.evaluate(() => rlLock());
    check(!(await page.$("#sunr")), "The passcode screen takes the walkthrough off the page");
    await page.fill("#rlGate input[type=password]", "1234"); await page.click("#rlGate form button"); await page.waitForSelector("#sunr");
    check(/Step 2 of 5/.test(await T(page)), "Unlocking brings it back where it was");
  });
  return fails;
}
