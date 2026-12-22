/* Homework time learner and insights */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }];
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("homework learner + insights", async () => {
    const todos = [], time = [], sleep = [], sets = [];
    for (let i = 0; i < 4; i++) { todos.push({ id: "d" + i, text: "Calc worksheet " + i, subjectId: "s1", due: D(-i - 2), done: true, doneOn: D(-i - 2) }); time.push({ id: "td" + i, cat: "Study", subjectId: "s1", todo: "d" + i, start: now - (i + 2) * 864e5, end: now - (i + 2) * 864e5 + (50 + i * 5) * 6e4 }); }
    todos.push({ id: "o1", text: "Calc worksheet 9", subjectId: "s1", due: D(0), done: false }, { id: "o2", text: "Calc worksheet 10", subjectId: "s1", due: D(1), done: false });
    for (let i = 1; i <= 40; i++) { const good = i % 2 === 0; sleep.push({ id: "z" + i, date: D(-i), bed: "23:00", wake: good ? "07:30" : "04:30" }); time.push({ id: "x" + i, cat: "Study", subjectId: "s2", start: now - i * 864e5 + 2 * H, end: now - i * 864e5 + 2 * H + (good ? 90 : 30) * 6e4 }); if (i % 3 === 0) sets.push({ id: "g" + i, date: D(-i), ex: "Bench", w: 50, r: 5 }); }
    const { page, errors, done } = await openApp({ mine: { subjects, todos, time, sleep, sets } });
    await goTab(page, "todo"); await page.waitForTimeout(200);
    const tt = await page.textContent("#main");
    check(/Tonight/.test(tt) && /usually ~/.test(tt), "To-do shows learned estimates for what's due by tomorrow");
    await page.screenshot({ path: "/tmp/b2-todo.png" });
    await goTab(page, "stats"); await page.waitForTimeout(300);
    const s = await page.textContent("#main");
    check(/Insights/.test(s) && /more<\/b>|more on days after/.test(await page.innerHTML("#main")), "Insights finds the sleep pattern");
    await page.screenshot({ path: "/tmp/b2-stats.png" });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
