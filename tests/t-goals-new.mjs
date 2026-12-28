/* Goals (Dec 28): making one from an idea, what the sentence says, editing, and the read-only view */
import { check } from "./harness.mjs";
import { D, main, shot } from "./dec-days.mjs";
import { goalsOn, goal, say } from "./goals-seed.mjs";

export default () => goalsOn("new goal", async (page, name, fits) => {
  await page.click('[data-act="golNew"]'); await shot(page, name + "-ideas"); await fits();
  await page.click('text="Study 20 hours for a big test"'); await page.fill('[name="title"]', "Ready for the SAT"); await page.selectOption('[name="sub"]', "s2"); await page.waitForTimeout(60);
  check(await page.inputValue('[name="title"]') === "Ready for the SAT", "Picking a subject keeps what I typed");
  check(/a week until/.test(await say(page)) && /by itself/.test(await say(page)), "The sentence says what it takes"); await shot(page, name + "-form"); await fits();
  await page.fill('[name="start"]', D(20)); check(/1 hour so far/.test(await say(page)), "Counting from an earlier day includes it"); await page.click('[data-form="goal"] .go:not([type=button])');
  let g = await goal(page, "Ready for the SAT"); check(g.src === "study" && g.sub === "s2" && g.cur === 1 && g.start === D(20), "It's saved and already counted");
  await page.click('[data-act="golNew"]'); await page.click('text="Work out 4 days a week"'); await page.fill('[name="target"]', "9"); await page.click('[data-form="goal"] .go');
  check(!(await goal(page, "Work out 4 days a week")) && /more days than there are/.test(await say(page)), "9 days a week isn't possible"); await page.click('[data-act="golCancel"]');

  await page.evaluate(() => { ui.golOpen = "g1"; render(); }); await page.click('[data-act="golEdit"]'); await page.fill('[name="title"]', "Read 10 books"); await page.fill('[name="target"]', "10"); await page.click('[data-form="goal"] .go');
  g = await goal(page, "Read 10 books"); check(g.id === "g1" && g.cur === 4 && g.target === 10 && g.due === "2027-02-28", "Editing keeps the progress");
  await page.evaluate(() => { peek = { id: Object.keys(buddies)[0], tab: "goals" }; tab = "duo"; render(); });
  check(/Run/.test(await main(page)) && !(await page.$('[data-act="golNew"],[data-form="golLog"]')), "My duo's page is read-only");
});
