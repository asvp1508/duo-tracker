/* Smoke test: opens every tab on laptop and phone sizes, in both looks, and fails on any script error.
   Run: node tests/smoke.mjs   (feature tests: node tests/run.mjs) */
import { openApp, goTab, check } from "./harness.mjs";

const TABS = ["today", "cards", "money", "duo", "chat", "dharma", "study", "calendar", "todo", "food", "gym", "sleep", "time", "skills", "goals", "stats", "reflect", "movie", "grades", "college", "settings"];
const day = d => { const x = new Date(Date.now() - d * 864e5); return x.toISOString().slice(0, 10); };
const sample = {
  subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }],
  todos: [{ id: "t1", text: "Finish worksheet", due: day(0), done: false }],
  events: [{ id: "e1", title: "Chem test", date: day(-3), type: "test", subjectId: "s2" }],
  time: [{ id: "x1", cat: "Study", subjectId: "s1", start: Date.now() - 864e5, end: Date.now() - 864e5 + 3600e3 }],
  sleep: [{ id: "z1", date: day(1), bed: "23:30", wake: "07:00" }],
};

export async function smoke() {
  let fails = 0;
  for (const look of ["quest", "classic"]) for (const vp of [{ width: 1280, height: 860 }, { width: 390, height: 844 }]) {
    const { page, errors, done } = await openApp({ mine: { ...sample, look }, theirs: { ...sample, nick: "Dhiya" }, viewport: vp });
    try {
      for (const t of TABS) { await goTab(page, t); }
      await page.waitForTimeout(300);
      check(errors.length === 0, `${look} ${vp.width}px: every tab opens with no script errors` + (errors.length ? "\n    " + errors.join("\n    ") : ""));
    } catch (e) { fails++; console.log(e.message); } finally { await done(); }
  }
  return fails;
}

if (import.meta.url === `file://${process.argv[1]}`) smoke().then(f => process.exit(f ? 1 : 0));
