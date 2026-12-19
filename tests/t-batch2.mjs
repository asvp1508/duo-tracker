/* Flashcards, focus sounds, phone-down mode, distraction tally, homework time learner, insights */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }];
const state = page => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k)))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("flashcards", async () => {
    const { page, errors, done } = await openApp({ mine: { subjects } });
    await goTab(page, "cards");
    await page.click('[data-act="cardAdd"][data-id="s1"]');
    await page.fill('form[data-form="cards"] input[name="q"]', "Derivative of sin x");
    await page.fill('form[data-form="cards"] input[name="a"]', "cos x");
    await page.click('form[data-form="cards"] summary');
    await page.fill('form[data-form="cards"] textarea', "d/dx x^2 :: 2x\nd/dx e^x :: e^x");
    await page.click('form[data-form="cards"] button.go');
    await page.waitForTimeout(200);
    check((await state(page)).cards.length === 3, "Adds one card plus a pasted list of two");
    await page.click('[data-act="cardGo"][data-id="s1"]');
    await page.click('[data-act="cardFlip"]'); await page.waitForTimeout(600);
    await page.screenshot({ path: "/tmp/b2-card.png" });
    await page.click('[data-act="cardGrade"][data-id="2"]');
    await page.click('[data-act="cardFlip"]'); await page.click('[data-act="cardGrade"][data-id="0"]');
    let st = await state(page);
    check(st.cards.some(c => c.box === 1 && c.due > D(0)) && st.cards.some(c => c.box === 0 && c.due === D(0)), "Good moves a card out a day, Again keeps it today");
    check(st.cardLog[D(0)] === 2, "Reviews are counted for XP");
    for (let i = 0; i < 3; i++) { if (!(await page.$('[data-act="cardFlip"]'))) break; await page.click('[data-act="cardFlip"]'); await page.click('[data-act="cardGrade"][data-id="3"]'); }
    check(!(await page.$(".cardrev")), "Review ends after the last card (missed card came back once)");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

  await run("focus: sounds, phone-down, distractions", async () => {
    const { page, errors, done } = await openApp({ mine: { subjects, timer: { cat: "Study", subjectId: "s1", start: now - 10 * 6e4 } } });
    await page.evaluate(() => document.querySelector('[data-act="focus"]').click());
    await page.waitForSelector("#focus .fsnd select");
    await page.selectOption('#focus [data-fs="k"]', "rain"); await page.waitForTimeout(300);
    check(await page.$('#focus input[data-fs="v"]'), "Picking a sound shows a volume slider");
    await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
    await page.waitForTimeout(5300);
    await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
    await page.waitForTimeout(1500);
    check(/Left 1 time/.test(await page.textContent("#focusPd")), "Leaving the app mid-session is counted on the focus screen");
    await page.click('#focus [data-act="distr"]'); await page.click('[data-dk="phone"]'); await page.waitForTimeout(200);
    await page.screenshot({ path: "/tmp/b2-focus.png" });
    await page.click('#focus [data-act="focusStop"]'); await page.waitForTimeout(500);
    const st = await state(page), e = st.time[st.time.length - 1];
    check(e && e.lv === 1 && e.aw >= 5e3, "The finished session keeps the leave count");
    check(st.distr.length === 1 && st.distr[0].k === "phone", "Distraction tap is saved");
    await page.keyboard.press("Escape").catch(() => {});
    await page.evaluate(() => document.querySelectorAll(".sheet").forEach(x => x.remove()));
    await goTab(page, "stats"); await page.waitForTimeout(300);
    check(/Time-wasters/.test(await page.textContent("#main")) && /Phone/.test(await page.textContent("#main")), "Stats shows the time-wasters tally");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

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
