/* Flashcards */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }];
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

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
  return fails;
}
