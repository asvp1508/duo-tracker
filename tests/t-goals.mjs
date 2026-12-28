/* The Goals tab (Dec 28): what Duo counts by itself, logging, pace, steps, repeating goals */
import { check } from "./harness.mjs";
import { D, main, shot } from "./dec-days.mjs";
import { goalsOn, goal, card } from "./goals-seed.mjs";

export default () => goalsOn("goals", async (page, name, fits) => {
  await shot(page, name + "-goals"); await fits();
  check(/4 of 12 books/.test(await card(page, "g1")) && /33%/.test(await card(page, "g1")), "An older goal keeps its number");
  check(/2 hours of 5 hours/.test(await card(page, "g2")) && /5 days|6 days left/.test(await card(page, "g2")), "Study this week counts by itself, for that subject only");
  check(/Behind/.test(await card(page, "g3")) && /Find three sources/.test(await card(page, "g3")), "Steps show the next one, and that it's behind");
  check(/76 kg, going for 72 kg/.test(await card(page, "g4")) && /50%/.test(await card(page, "g4")), "Going down counts from where it started");
  check(/Reached/.test(await main(page)) && await page.$('.gl-donerow[data-id="g5"]'), "A reached goal has its own place");
  check(/Run <b>5<\/b> km/.test(await page.textContent(".gl-duo")), "My duo's goals are there, as plain text");
  await page.click('.gl-duo [data-act="nudge"]'); check(await page.evaluate(() => /Run/.test(S.nudges.at(-1).text)), "Nudge is about that goal");

  await page.fill('[data-goal="g1"] [name="n"]', "2"); await page.click('[data-goal="g1"] .gl-log .go');
  let g = await goal(page, "Read 12 books"); check(g.cur === 6 && g.base === 4 && g.log.length === 1 && g.log[0].d === D(28), "Adding keeps the old total and remembers the day");
  await page.click('.gl-top[data-id="g1"]'); await shot(page, name + "-open");
  await page.click('[data-act="golLogDel"]'); check((await goal(page, "Read 12 books")).cur === 4, "Removing the entry takes it back off");
  await page.click('.gl-top[data-id="g2"]'); check(/Made it 2 of the last/.test(await card(page, "g2")), "Past weeks: 6h and 5h made it, 4h didn't"); await shot(page, name + "-week"); await fits();
  await page.click('.gl-top[data-id="g4"]'); check(await page.$(".gl-line"), "A changing number draws a line");

  await page.click('[data-goal="g3"] [data-act="golStepToday"]');
  const td = await page.evaluate(() => S.todos.find(t => t.text === "Find three sources")); check(td && td.due === D(28), "A step goes on today's to-do list");
  await page.evaluate(id => ACT.todo(id), td.id); g = await goal(page, "Science fair"); check(g.steps[1].done && g.cur === 2, "Ticking the to-do ticks the step");
  await page.click('.gl-top[data-id="g3"]'); await page.click('[data-act="golStep"][data-s="b"]');
  check(await page.evaluate(id => !S.todos.find(t => t.id === id).done, td.id) && (await goal(page, "Science fair")).cur === 1, "And unticking the step unticks the to-do");
  await page.fill('[data-form="golStepNew"] [name="text"]', "Practice talk"); await page.press('[data-form="golStepNew"] [name="text"]', "Enter"); check((await goal(page, "Science fair")).target === 4, "A new step counts");
});
