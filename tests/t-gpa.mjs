/* GPA card on the Grades tab: weighted and unweighted, what-if grades, the school's own rules. */
import { goTab, check } from "./harness.mjs";
import { at, subjects, shot, group } from "./dec-days.mjs";
import { SIZES, opts, openGpa, nums, pick, type } from "./gpa-seed.mjs";

export default async function () {
  let fails = 0;
  for (const [n, viewport] of SIZES)
    fails += await group("GPA " + n, opts(viewport), async page => {
      await goTab(page, "grades");
      if (n === "phone") check(!await page.isVisible(".gpacard"), "On a phone the simulator still comes first");
      await openGpa(page, n);
      /* A 4+1, B 3, A- 3.7+.5 */
      check(await nums(page) === "4.07 3.57", "Levels come from the name and the course plan: " + await nums(page));
      check(await page.locator(".gprow").count() === 5 && /AP Gov/.test(await page.textContent(".gplist")), "A planned class shows up without typing it again");
      await shot(page, "gpa-" + n);
      await pick(page, '[data-gp="wi"][data-gid="c:c2"]', "A");
      check(/4\.40 weighted \+0\.33.*3\.90 unweighted \+0\.33/.test(await page.textContent(".gpwl")), "What if an A in English: " + await page.textContent(".gpwl"));
      check(await nums(page) === "4.07 3.57" && await page.evaluate(() => !JSON.stringify(S).includes("gpWi")), "What-ifs don't touch the real GPA");
      await shot(page, "gpa-whatif-" + n);
      await page.click('[data-act="gpFill"][data-id=""]');
      await page.click(".gpmore:last-of-type summary");
      await type(page, '[data-gp="add"][data-gid="AP"]', "0.5"); await pick(page, '[data-gp="pm"]', "0");
      check(await nums(page) === "4.00 3.67", "The school's own weights and no plus or minus: " + await nums(page));
      await type(page, '[data-gp="add"][data-gid="AP"]', "1"); await pick(page, '[data-gp="pm"]', "1");
      if (n === "phone") { check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll(".gpacard *")].every(e => e.getBoundingClientRect().right <= innerWidth)), "Nothing runs off the side"); }
      await page.evaluate(() => { ACT.peek(buddyIds()[0]); peek.tab = "grades"; render(); });
      check(/Bio/.test(await page.textContent("#main")) && await page.locator(".gpacard").count() === 0, "Looking at your duo's grades shows no GPA");
    });
  fails += await group("GPA from nothing", { now: at(24, 13), mine: { subjects }, theirs: {} }, async page => {
    await goTab(page, "grades");
    check(await nums(page) === "– –" && await page.isVisible('[data-form="gpBase"]'), "A new person is shown how to start");
    await shot(page, "gpa-empty");
  });
  return fails;
}
