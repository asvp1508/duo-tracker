/* Both wake names are taken off the front of what you said, and only there */
import { check } from "./harness.mjs";
import { at, subjects, group } from "./dec-days.mjs";
export default () => group("hey names", { now: at(24, 13), mine: { subjects }, theirs: {} }, async page => {
  const clean = t => page.evaluate(t => hwClean(t), t);
  for (const t of ["Hey Krishna, add two waters", "hey krishna. add two waters", "Hey Duo add two waters", "Hey dual, add two waters"]) check(await clean(t) === "add two waters", t);
  check(await clean("Krishna said fight") === "Krishna said fight" && await clean("hey dude, water") === "hey dude, water", "Other words stay");
  check(/hey Krishna.*hey Duo/.test(await page.evaluate(() => hwText())), "The switch names both");
});
