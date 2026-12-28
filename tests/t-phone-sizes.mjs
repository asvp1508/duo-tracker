/* Phone section sizes: long tabs are split up and nothing is wider than the screen.
   Checked at set times of day, because Today shows other cards at night. The Sunday reset invite is only there on Sundays and
   Mondays, so its height is left out: the result must not depend on which day the test runs. */
import { openApp, goTab, check } from "./harness.mjs";
import { busy } from "./phone-seed.mjs";
const TABS = ["today", "todo", "calendar", "study", "cards", "grades", "college", "time", "food", "gym", "sleep", "duo", "chat", "goals", "skills", "money", "reflect", "stats", "coach", "settings"];
const clock = (h, m) => { const d = new Date(); d.setHours(h, m, 0, 0); return d.getTime(); };
/* goes through every section of the given tabs with the clock at h:m */
async function sizes(h, m, tabs) {
  const now = clock(h, m), { mine, extra } = busy(now), when = `at ${h}:${m}: `;
  const { page, done } = await openApp({ mine, theirs: { ...mine, nick: "Dhiya" }, extra, viewport: { width: 360, height: 740 }, now });
  const wide = [], tall = [];
  try {
    for (const t of tabs) { await goTab(page, t);
      if (t === "today" && h === 21) for (const c of [".lkrisk", ".snask", ".mocard", ".ckcard"]) check(await page.$(c), when + c + " is on Today, so this is a full evening");
      const secs = await page.$$eval(".phtabs button", L => L.map(b => b.dataset.ph));
      for (const s of secs.length ? secs : [""]) { if (s) await page.click(`[data-ph="${s}"]`);
        const r = await page.evaluate(() => ({ h: (document.documentElement.scrollHeight - (document.querySelector(".sunban")?.offsetHeight || 0)) / innerHeight, w: Math.max(0, ...[...document.querySelectorAll("#main>*,#main .card,.top>*,.phtabs")].map(e => e.getBoundingClientRect().right)), any: [...document.querySelectorAll("#main .card")].some(c => c.getClientRects().length) }));
        if (r.w > 361 || !r.any) wide.push(t + s); if (r.h > 3.4) tall.push(`${t} ${s}: ${r.h.toFixed(1)}`); } }
    check(!wide.length, when + "nothing is wider than the screen, no section is empty " + wide);
    check(!tall.length, when + "no section is longer than about 3 screens " + tall);
  } finally { await done(); }
}

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };
  await run("sizes by day", () => sizes(14, 30, TABS));
  await run("sizes in the morning", () => sizes(9, 30, ["today"]));
  await run("sizes at night", () => sizes(21, 30, TABS));
  await run("sizes after midnight", () => sizes(1, 30, ["today"]));
  return fails;
}
