/* Vacation and school break mode */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("break mode", async () => {
    const days = {}; for (let i = 3; i < 8; i++) days[D(-i)] = true;
    const { page, errors, done } = await openApp({
      mine: { skills: [{ id: "k1", name: "Reading", days }], breaks: [{ id: "old", kind: "vac", from: D(-2), to: D(-1), name: "" }] },
      theirs: { breaks: [{ id: "b1", kind: "vac", from: D(-1), to: D(4), name: "" }] },
    });
    await page.waitForTimeout(400);
    check(await page.evaluate(() => streak(S.skills[0])) === 5, "Break days bridge a streak instead of breaking it");
    check(!/You missed yesterday/.test(await page.textContent("#main")), "No streak freeze offer for a break day");
    check(await page.evaluate(() => { const c = catchUp(); return !c.nights.some(d => brOn(S, d)) && !c.water.some(d => brOn(S, d)); }), "Catch up skips break days");

    await goTab(page, "settings"); await page.waitForTimeout(200);
    check(/Vacation and school breaks/.test(await page.textContent("#main")), "Settings has the break card");
    await page.fill('form[data-form="brAdd"] [name=name]', "Winter break");
    await page.fill('form[data-form="brAdd"] [name=to]', D(3));
    await page.click('[data-brk="school"]');
    check(await page.inputValue('form[data-form="brAdd"] [name=to]') === D(3), "Picking the kind keeps the typed dates");
    await page.click('form[data-form="brAdd"] button[type=submit]'); await page.waitForTimeout(300);
    const st = await state(page), nb = (st.breaks || []).find(b => b.name === "Winter break");
    check(nb && nb.kind === "school" && nb.from === D(0) && nb.to === D(3), "The break is saved with its kind and dates");
    check(await page.evaluate(() => gentle()), "A break day is quiet like a gentle day");

    await goTab(page, "today"); await page.waitForTimeout(200);
    const t = await page.textContent("#main");
    check(/Winter break/.test(t) && /day 1 of 4/.test(t), "Today shows the break and which day it is");
    await page.screenshot({ path: "/tmp/break-today.png" });

    await goTab(page, "duo"); await page.waitForTimeout(200);
    check(/Dhiya is on vacation/.test(await page.textContent("#main")), "Duo tab shows your duo is on vacation");
    await page.screenshot({ path: "/tmp/break-duo.png" });

    await goTab(page, "today"); await page.waitForTimeout(150);
    await page.click('.brcard [data-act="brEnd"]'); await page.waitForTimeout(300);
    const s2 = await state(page);
    check(!(s2.breaks || []).some(b => b.name === "Winter break") && !(await page.$(".brcard")), "Ending a break that started today removes it");
    check(await page.evaluate(() => !!coContext() && !coContext().onBreak), "Coach context works and drops the break once it ends");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
