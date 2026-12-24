/* Promises you make yourself (Dec 24): answering on Today, the To-do card, pushing back a to-do */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, shot, group } from "./dec-days.mjs";
const pr = (id, text, d, more) => ({ id, text, due: D(d), at: at(d - 1, 12), src: "me", todo: "", st: "open", on: "", push: 0, ...more });
const td = (id, text, d, more) => ({ id, text, due: D(d), subjectId: "s1", pri: false, done: false, doneOn: "", at: at(d - 2, 9), ev: "", ...more });
const P = page => page.evaluate(() => S.promises || []);

export default async function () {
  let fails = 0;
  const promises = [pr("p1", "finish the essay", 23), pr("p2", "study bio", 24), pr("p3", "go for a run", 26), pr("p4", "read", 20, { st: "kept" }), pr("p5", "wake up early", 21, { st: "kept" }), pr("p6", "clean", 18, { st: "broke" })];
  fails += await group("today", { now: at(24, 13), mine: { subjects, promises }, theirs: {} }, async page => {
    await goTab(page, "today"); const card = () => page.textContent(".prtoday");
    check(/finish the essay/.test(await card()) && /study bio/.test(await card()) && !/go for a run/.test(await card()), "Today asks about late and today's promises, not later ones");
    await shot(page, "today"); await page.click('.prtoday [data-act="prPush"][data-id="p1"]'); await page.waitForTimeout(200);
    check((await P(page))[0].due === D(25) && !/finish the essay/.test(await card()), "One move to tomorrow");
    await page.click('[data-act="prKept"][data-id="p2"]'); await page.waitForTimeout(200);
    check(!(await page.$(".prtoday")), "Answered, the card goes away");
    await goTab(page, "todo"); const t = await page.textContent(".prcard"); await shot(page, "todo-card");
    check(/3 of 4 kept in 30 days/.test(t) && /3 in a row/.test(t), "The score counts kept, not kept and the run");
    check(!(await page.$('.prcard [data-act="prPush"]')), "A moved promise can't be moved again");
    await page.fill(".prnew [name=text]", "sleep by 11"); await page.click(".prnew .go"); await page.waitForTimeout(200);
    check((await P(page)).some(p => p.text === "sleep by 11" && p.due === D(25)), "You can type one in");
  });

  const todos = [td("t1", "Calc set 4", 24), td("t2", "Bio notes", 28)];
  fails += await group("to-do", { now: at(24, 20), mine: { subjects, todos }, theirs: {} }, async page => {
    const move = async (id, d) => { await page.click(`button[data-act="todoEdit"][data-id="${id}"]`); await page.fill('[data-form="todoEdit"] [name=due]', D(d)); await page.click('[data-form="todoEdit"] .go'); await page.waitForTimeout(200); };
    await goTab(page, "todo"); await move("t2", 30); check(!(await page.$(".prbar")), "Moving a to-do that isn't due yet asks nothing");
    await move("t1", 25); await shot(page, "todo-pushed"); check(/Pushed back/.test(await page.textContent(".prbar")), "Pushing back one that's due asks");
    await page.click(".prbar .go"); await page.waitForTimeout(200); check((await P(page))[0].todo === "t1", "The promise is tied to the to-do");
    await page.click('[data-act="todo"][data-id="t1"]'); await page.waitForTimeout(200);
    check(await page.evaluate(() => prScore().kept === 1 && !prOpen().length), "Ticking the to-do keeps the promise");
    await page.evaluate(() => ACT.clearDone()); await page.waitForTimeout(200);
    check(await page.evaluate(() => prScore().kept === 1 && !prOpen().length), "Clearing done to-dos doesn't lose that");
    const pop = await page.evaluate(() => { S.promises.push({ id: "z", text: "stretch", due: today(), at: 1, st: "open", push: 0 }); prNudge(); const a = document.getElementById("toastMsg").textContent; toast("x"); prNudge(); return [a, document.getElementById("toastMsg").textContent]; });
    check(/stretch/.test(pop[0]) && pop[1] === "x", "One reminder an evening");
  });
  return fails;
}
