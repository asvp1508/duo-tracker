/* Forgotten-timer check */
import { openApp, goTab, check, ME, BUD } from "./harness.mjs";
const D = n => { const x = new Date(Date.now() - 3 * 36e5 + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const H = 36e5, now = Date.now();
const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }];

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("forgotten timer", async () => {
    const { page, errors, done } = await openApp({ mine: { subjects, timer: { cat: "Study", subjectId: "s1", start: now - 5 * H, seen: now - 4 * H } } });
    await page.waitForSelector("#tmChk", { timeout: 25000 });
    check(/running for/.test(await page.textContent("#tmChk")), "A 5h timer nobody touched for 4h asks before counting it");
    await page.screenshot({ path: "/tmp/b1-timer.png" });
    await page.click('#tmChk [data-tm="cut"]'); await page.waitForTimeout(300);
    const st = await page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));
    const e = st.time[st.time.length - 1];
    check(!st.timer && e && Math.abs((e.end - e.start) - 1 * 36e5) < 6e4, "Stop-at-last-seen logs just the 1h before you left");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
