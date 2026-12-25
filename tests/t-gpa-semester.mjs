/* GPA over time: transcript GPA, past classes, finishing a semester, and what Ask Duo and the Coach see. */
import { check } from "./harness.mjs";
import { shot, group } from "./dec-days.mjs";
import { SIZES, opts, openGpa, near, type } from "./gpa-seed.mjs";

export default async function () {
  let fails = 0;
  for (const [n, viewport] of SIZES)
    fails += await group("GPA semesters " + n, opts(viewport), async page => {
      await openGpa(page, n);
      await page.fill('[data-form="gpBase"] [name=w]', "4.1"); await page.fill('[data-form="gpBase"] [name=u]', "3.8"); await page.fill('[data-form="gpBase"] [name=n]', "27");
      await page.click('[data-form="gpBase"] .go'); await page.waitForTimeout(60);
      const T = await page.evaluate(() => gpAll().all);
      check(near(T.w, (4.1 * 27 + 12.2) / 30) && near(T.u, (3.8 * 27 + 10.7) / 30) && T.n === 30, "It builds on the transcript GPA");
      const add = async (g, name) => { await page.selectOption('[data-form="gpClass"] [name=y]', "11"); await page.selectOption('[data-form="gpClass"] [name=s]', "Y"); await page.fill('[data-form="gpClass"] [name=name]', name); await page.fill('[data-form="gpClass"] [name=g]', g); await page.click('[data-form="gpClass"] .go'); await page.waitForTimeout(80); };
      await add("great", "Honors Chem");
      check(await page.evaluate(() => gpPast().length) === 0 && await page.inputValue('[data-form="gpClass"] [name=name]') === "Honors Chem", "A grade it can't read isn't saved, and nothing typed is lost");
      await add("b+", "Honors Chem");
      check(await page.evaluate(() => { const x = gpPast()[0], s = gpSum([x]); return x.g === "B+" && x.lv === "Honors" && s.n === 2 && Math.abs(s.w - 3.8) < 1e-9; }), "A full year honors class counts double, with its level guessed");
      await type(page, '[data-gp="pg"]', "95");
      check(await page.evaluate(() => gpPast()[0].g + gpPast()[0].p) === "A95", "Past grades can be fixed in place");
      await shot(page, "gpa-past-" + n);

      const before = await page.evaluate(() => gpAll().all.w);
      await page.click('[data-act="gpFinish"]'); await page.waitForTimeout(100);
      const F = await page.evaluate(() => ({ w: gpAll().all.w, now: gpNow(), fin: gpPast().filter(x => x.s === "1").length, open: G().courses.flatMap(c => c.items).length, rows: gpRows().length }));
      check(near(F.w, before) && F.fin === 3 && F.open === 0 && F.now.s === "2" && F.rows === 5, "Finishing keeps the GPA the same, saves the finals and clears the scores");
      check(await page.evaluate(() => { change(() => G().courses[1].items.push({ id: "z", name: "Quiz", max: 10, exp: "", score: 10 })); return gpAll().term.n; }) === 1, "Semester 2 grades then count on their own");
      await page.evaluate(() => { ui.course = "c2"; ACT.newSem(); });
      check(await page.evaluate(() => gpPast().filter(x => x.name === "English 12").length === 2 && gpNow().s === "1"), "Starting one class over keeps its grade too");
      check(await page.evaluate(() => { const r = askRun("what's my gpa?"); return / weighted$/.test(r.big) && r.left.length === 0; }), "Ask Duo knows it");
      check(await page.evaluate(() => coContext(true).gpa.semesterClasses > 30), "So does the Coach");
    });
  return fails;
}
