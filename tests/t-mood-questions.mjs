/* Reflection questions follow the mood you pick (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, subjects, main, shot, group } from "./dec-days.mjs";

export default async function () {
  let fails = 0;
  fails += await group("mood questions", { now: at(24, 21), mine: { subjects }, theirs: {} }, async page => {
    await goTab(page, "reflect");
    check(/How did the day go/.test(await main(page)), "No mood yet: the usual questions");
    await page.click('[data-act="rfMood"][data-id="5"]'); check(/What made today peak/.test(await main(page)), "Great asks what made it peak");
    await page.fill('[data-rf="went"]', "beach"); await page.click('[data-act="rfMood"][data-id="2"]'); await shot(page, "reflect");
    check(/outside your control/.test(await main(page)) && await page.inputValue('[data-rf="went"]') === "beach", "Meh asks about control, and typed words stay");
    await page.click('[data-act="rfDay"][data-id="-1"]'); await page.click('[data-act="rfMood"][data-id="5"]');
    check(/How did the day go/.test(await main(page)), "Days before today keep the questions they answered");
    check(!(await page.evaluate(() => JSON.stringify(S))).includes("beach"), "Nothing from Reflect gets into the data your duo can read");
  });
  return fails;
}
