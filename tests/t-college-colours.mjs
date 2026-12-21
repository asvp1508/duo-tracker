/* College tab: ticked checklist boxes must not share the green that marks an Accepted school. */
import { openApp, goTab, check } from "./harness.mjs";
const school = (id, name, status) => ({ id, name, type: "Target", status, plan: "RD", check: [{ id: id + "1", text: "Application form", done: true }, { id: id + "2", text: "Main essay", done: status !== "Submitted" }] });
export default async function run() {
  const schools = [school("a", "Georgia State", "Accepted"), school("b", "Georgia Tech", "Deferred"), school("c", "Purdue", "Submitted")];
  const { page, errors, done } = await openApp({ mine: { theme: "ocean", college: { year: "12", schools } } });
  try {
    await goTab(page, "college");
    await page.waitForSelector(".cgrid .chk.on");
    for (const theme of ["ocean", "emerald", "royal"]) {
      const r = await page.evaluate(t => {
        S.theme = t; applyTheme(); render();
        const bg = q => getComputedStyle(document.querySelector(q)).backgroundColor;
        return { pill: bg(".cgrid .tag.st-Accepted"), tick: bg(".cgrid .chk.on"), empty: bg(".cgrid .chk:not(.on)"), card: bg("details.school.st-Accepted .chk.on") };
      }, theme);
      check(r.tick !== r.pill && r.card !== r.pill, `${theme}: ticks are not the Accepted green (${r.tick} vs ${r.pill})`);
      check(r.tick !== r.empty, `${theme}: ticked and empty boxes still look different`);
      if (process.env.SHOT) await (await page.$(".cgrid")).screenshot({ path: `${process.env.SHOT}/${theme}.png` });
    }
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
