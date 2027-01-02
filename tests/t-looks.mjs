/* The daily looks: a new one each day by the date alone, all of them draw your real day without errors, their rows do what the app's rows do,
   and every tab fits. */
import { openApp, goTab, check } from "./harness.mjs";
import { mine, theirs } from "./clean-seed.mjs";

/* the clock here is always Dec 31, so the to-dos are due around it and not around the real today */
const todos = mine.todos.map((t, i) => ({ ...t, due: i < 2 ? "2026-12-31" : "2027-01-03" }));
export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };
  const { page, errors, done } = await openApp({ mine: { ...mine, lw: undefined, todos }, theirs, viewport: { width: 390, height: 760 }, now: Date.parse("2026-12-31T15:00:00") });
  await run("daily", async () => {
    check(await page.evaluate(() => lwKey()) === "glass", "The first day is Glass");
    const days = await page.evaluate(() => { const out = []; for (let i = 1; i <= LOOKS.length; i++) { out.push(lwKey(addDays("2026-12-31", i))); } return out; });
    check(new Set(days).size === days.length && days.at(-1) === "glass", "Every look gets a day before one comes back");
  });
  await run("every look", async () => {
    const bad = [];
    for (const k of await page.evaluate(() => LOOKS.map(l => l[0]).slice(1))) {
      await page.evaluate(k => ACT.lwSet(k), k);
      const ok = await page.waitForFunction(k => LWS.K && LWS.K.root.className.startsWith(k) && LWS.K.t > .1, k, { timeout: 20000 }).catch(() => 0);
      const r = ok && await page.evaluate(() => { const R = LWS.K.root, b = R.querySelectorAll(".pg.today [data-task]"), go = R.querySelector(".pg.today [data-lwgo]"); return { rows: b.length, go: !!go, junk: /undefined|NaN|\[object/.test(R.innerText) }; });
      if (r) { await page.evaluate(() => (LWS.K.root.querySelector('.pg.today [data-act="water"]') || lwSc).click()); await page.waitForTimeout(60); }
      if (!r || r.rows !== 6 || !r.go || r.junk || errors.length) bad.push(k + JSON.stringify(r) + errors.splice(0).join());
    }
    check(!bad.length, "Every look opens with six rows, the timer and real numbers " + bad);
  });
  await run("rows", async () => {
    const hit = q => page.evaluate(q => { const b = [...LWS.K.root.querySelectorAll(".pg.today button")].find(b => b.matches(q) || b.dataset.task && LWD.tasks[b.dataset.task].act === q); b.click(); }, q);
    await page.evaluate(() => ACT.lwSet("lotus")); await page.waitForFunction(() => LWS.K?.root.className.startsWith("lotus"));
    const was = await page.evaluate(() => lwDay.left); await hit("todo");
    check(await page.evaluate(() => S.todos.filter(t => t.done).length === 1 && LWD.tasks.length === 6 && LWD.tasks.filter(t => t.done).length === 1 && LWS.K.root.querySelectorAll(".tk.done").length === 1), "Ticking a row ticks the to-do in place");
    check(await page.evaluate(() => lwDay.left) === was - 1, "One less is left");
    check(await page.evaluate(() => { const m = document.getElementById("main"); return !document.elementsFromPoint(9, m.getBoundingClientRect().top + 4).includes(m); }), "Taps reach the scene's foot");
    const w0 = await page.evaluate(() => S.water[today()] || 0); await hit('[data-act="water"]'); check(await page.evaluate(() => S.water[today()]) === w0 + 1, "Water counts");
    await hit("[data-lwgo]"); await page.waitForTimeout(200); if (await page.$("#startSheet")) await page.click("#startSheet .go");
    check(await page.evaluate(() => !!S.timer && !!document.getElementById("focus")), "The timer starts, with Krishna"); await page.evaluate(() => closeFocus());
  });
  await run("tabs", async () => {
    const bad = [];
    for (const t of await page.evaluate(() => TABS.map(t => t[0]))) { await goTab(page, t);
      if (await page.evaluate(() => !lwSc.hidden && tab !== "today" || [...document.querySelectorAll("#main>*,#lwStage *")].some(e => e.getBoundingClientRect().right > innerWidth + 1))) bad.push(t); }
    check(!bad.length, "Every tab fits, and the scene stays on Today " + bad);
  });
  await run("choose", async () => {
    await page.evaluate(() => ACT.lwPick()); check(await page.$$eval(".lw-tile", L => L.length) === await page.evaluate(() => LOOKS.length), "Settings shows every look");
    await page.click('.lw-picker [data-act="lwOff"]'); check(await page.evaluate(() => !lwOn() && !document.getElementById("lwBack") && lwSc.hidden && !document.documentElement.dataset.lw), "My old look clears it all away");
  });
  await run("old themes", async () => check(await page.evaluate(() => Object.keys(THEMES).includes("aurora") && THEMES.aurora.bg !== THEMES["lw-aurora"].bg && Object.keys(THEMES).includes("lotus")), "The old Aurora and Lotus themes are untouched"));
  await run("errors", async () => check(!errors.length, "no script errors " + errors.join("\n")));
  await done(); return fails;
}
