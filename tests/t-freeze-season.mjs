/* Streak freezes and monthly seasons */
import { openApp, goTab, check, ME } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("freeze + season", async () => {
    const water = {}; for (let i = 0; i < 17; i++) { const d = D(-i); if (d.slice(0, 7) === D(0).slice(0, 7)) water[d] = 3; }
    const days = {}; for (let i = 2; i < 8; i++) days[D(-i)] = true;
    const { page, errors, done } = await openApp({ mine: { water, skills: [{ id: "k1", name: "Reading", days }], time: [{ id: "t", cat: "Study", start: now - 5 * 864e5, end: now - 5 * 864e5 + 3 * H }] } });
    await page.waitForTimeout(500);
    check(/You missed yesterday/.test(await page.textContent("#main")), "Today offers a streak freeze for yesterday's miss");
    await page.click('[data-act="frzUse"]'); await page.waitForTimeout(300);
    const st = await state(page);
    check(st.frozen && st.frozen[D(-1)] && st.frozen[D(-1)][0] === "k1", "The freeze is saved for yesterday");
    check(await page.evaluate(() => !document.querySelector(".frzcard")), "The offer goes away");
    const n = Object.keys(water).length;
    await page.waitForTimeout(4500);
    await goTab(page, "settings"); await page.waitForTimeout(200);
    const s2 = await state(page);
    if (n >= 15) check(s2.seasons && s2.seasons[D(0).slice(0, 7)], "15 active days this month earns the season");
    check(/Seasons/.test(await page.textContent("#main")), "Settings shows Seasons");
    if (n >= 15) { await page.click('.season [data-act="theme"]'); await page.waitForTimeout(200); check(/^s-\d+$/.test((await state(page)).theme), "An earned season theme can be used"); }
    await page.screenshot({ path: "/tmp/b3-season.png" });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
