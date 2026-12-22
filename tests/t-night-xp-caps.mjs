/* Night theme and XP caps */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5;
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("night theme + XP caps", async () => {
    const late = new Date("2026-12-21T23:10:00").getTime();
    const t0 = new Date("2026-12-21T09:00:00").getTime();
    const { page, errors, done } = await openApp({ now: late, mine: { theme: "forest", subjects: [{ id: "s1", name: "Calc", color: "#4f8cff" }], time: [{ id: "a", cat: "Study", subjectId: "s1", start: t0, end: t0 + 8 * H }] } });
    await page.evaluate(() => localStorage.setItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k)) + ".night", JSON.stringify({ on: true, k: "night" })));
    await page.evaluate(() => { location.hash = "today"; window.dispatchEvent(new HashChangeEvent("hashchange")); });
    await page.waitForTimeout(200);
    const bg = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim());
    check(bg === "#120b22", "After 10 PM the night theme replaces Forest (" + bg + ")");
    const xp = await page.evaluate(() => [...document.querySelectorAll(".chip b")].map(b => b.textContent).find(t => /^\+/.test(t)));
    check(xp === "+360", "8 hours of study earns the 6-hour cap of 360 XP (" + xp + ")");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
