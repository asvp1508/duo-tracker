/* Looking at your duo's skills: the plan, the practice notes and the days, and nothing you can press. */
import { check } from "./harness.mjs";
import { at, D, main, group } from "./dec-days.mjs";

const theirs = {
  skills: [{ id: "h1", name: "Violin", days: { [D(24)]: 1 }, steps: [{ id: "a", s: "Start", t: "Hold the bow" }] }],
  time: [{ id: "ht", cat: "Skill", subjectId: "h1", start: at(24, 9), end: at(24, 9, 30), note: "Scales" }],
};

export default () => group("duo skills", { now: at(24, 13), theirs }, async page => {
  await page.evaluate(() => { peek = { id: Object.keys(buddies)[0], tab: "skills" }; tab = "duo"; render(); });
  await page.click(".skhead"); const p = await main(page);
  check(/Hold the bow/.test(p) && /Scales/.test(p) && !(await page.$(".skpg [data-act=skGo]")), "My duo's skill opens, read-only");
});
