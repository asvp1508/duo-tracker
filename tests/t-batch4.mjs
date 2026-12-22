/* Big countdowns, morning brief, burnout meter, money tracker */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5;
const nine = (() => { const d = new Date(); d.setHours(9, 15, 0, 0); return d.getTime(); })();
const D = (n, base = nine) => { const x = new Date(base - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("brief + burnout + countdowns", async () => {
    const sleep = [], time = [];
    for (let i = 0; i < 7; i++) { sleep.push({ id: "z" + i, date: D(-i), bed: "02:30", wake: "07:00" }); time.push({ id: "t" + i, cat: "Study", subjectId: "s1", start: nine - i * 864e5 - 10 * H, end: nine - i * 864e5 - 4 * H }); }
    const { page, errors, done } = await openApp({ now: nine, mine: { subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }], sleep, time,
      todos: [{ id: "a", text: "Lab report", due: D(0), done: false }], events: [{ id: "e", title: "Bio quiz", date: D(2), type: "test" }], cds: [{ id: "c1", title: "Winter break", date: D(3), emoji: "🎄", at: nine - 20 * 864e5 }] } });
    await page.waitForTimeout(500);
    const txt = await page.textContent("#main");
    check(/MORNING BRIEF/.test(txt) && /Lab report/.test(txt) && /Bio quiz/.test(txt), "Morning brief lists what's due and the next test");
    check(/Burnout check/.test(txt) && /Burning out|Stretched/.test(txt), "Short late nights + heavy study trigger the burnout check");
    check(/Winter break/.test(txt), "Countdown tile shows on Today");
    await page.screenshot({ path: "/tmp/b4-today.png", fullPage: true });
    await page.click('[data-act="briefOk"]'); await page.waitForTimeout(200);
    check(!/MORNING BRIEF/.test(await page.textContent("#main")), "Got it hides the brief for today");
    await goTab(page, "calendar"); await page.click('.cdcard [data-act="cdNew"]');
    await page.fill('form[data-form="cd"] input[name="title"]', "SAT"); await page.fill('form[data-form="cd"] input[name="date"]', D(30));
    await page.click('form[data-form="cd"] button.go'); await page.waitForTimeout(200);
    check((await state(page)).cds.length === 2, "Countdowns can be added from Calendar");
    await goTab(page, "stats"); await page.waitForTimeout(200);
    check(/Burnout meter/.test(await page.textContent("#main")), "Stats has the burnout meter");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

  await run("money", async () => {
    const { page, errors, done } = await openApp({ mine: {} });
    await goTab(page, "money");
    await page.fill('form[data-form="budget"] input', "100"); await page.click('form[data-form="budget"] button'); await page.waitForTimeout(150);
    for (const [a, c] of [["12.5", "food"], ["40", "fun"]]) { await page.fill('form[data-form="money"] input[name="amt"]', a); await page.selectOption('form[data-form="money"] select', c); await page.click('form[data-form="money"] button.go'); await page.waitForTimeout(150); }
    await page.check('form[data-form="money"] input[value="in"]', { force: true }); await page.fill('form[data-form="money"] input[name="amt"]', "20"); await page.click('form[data-form="money"] button.go'); await page.waitForTimeout(150);
    const txt = await page.textContent("#main");
    check(/\$52\.50/.test(txt) && /\$47\.50/.test(txt), "Spent and left-in-budget add up ($52.50 spent, $47.50 left)");
    await page.fill('form[data-form="saveNew"] input[name="name"]', "AirPods"); await page.fill('form[data-form="saveNew"] input[name="target"]', "15"); await page.click('form[data-form="saveNew"] button'); await page.waitForTimeout(150);
    await page.click('[data-act="saveAdd"][data-n="10"]'); await page.click('[data-act="saveAdd"][data-n="5"]'); await page.waitForTimeout(150);
    check(/Reached/.test(await page.textContent("#main")), "Savings goal fills up");
    await page.screenshot({ path: "/tmp/b4-money.png", fullPage: true });
    const st = await state(page);
    check(st.money.length === 3 && st.money.filter(m => m.in).length === 1, "Money entries are saved");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
