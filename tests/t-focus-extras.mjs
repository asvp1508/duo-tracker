/* Focus sounds, phone-down mode and the distraction tally */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }];
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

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
  return fails;
}
