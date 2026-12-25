/* Promises, screen time swap, the year in one line, the worry box and See the math were removed (Dec 25).
   Nothing shows them any more, but what people had saved in them stays saved, in backups and through a normal edit. */
import { goTab, check, ME } from "./harness.mjs";
import { at, D, subjects, main, group } from "./dec-days.mjs";
const worry = { id: "worrydue1", k: "worry", text: "I'll fail physics", on: D(20), out: "", at: at(10, 20), updated: at(10, 20) };
const priv = `people/${ME.uid}/private/`;
const extra = { [priv + "pv-worrydue1"]: { json: JSON.stringify(worry), updated: worry.updated }, [priv + "yl-2027"]: { [D(24)]: { x: "A quiet old line", t: 5 } } };
const promises = [{ id: "p1", text: "finish the essay", due: D(23), at: 1, src: "me", todo: "", st: "open", on: "", push: 0 }];
const scr = { limit: 90, g: "g1", log: { [D(22)]: { m: 30, l: 90, g: "g1", a: 1 } } };
const goals = [{ id: "g1", title: "Learn guitar", cur: 1, target: 20, unit: "hours", due: "" }];
const GONE = /promise|scroll|screen time|worry|worries|fail physics|one line|quiet old line|see the math/i;

const look = async page => {
  for (const t of ["today", "todo", "study", "goals", "reflect", "chat"]) { await goTab(page, t); const m = (await main(page)).match(GONE); check(!m, t + " shows none of them " + (m || "")); }
  await goTab(page, "goals"); check(/Learn guitar/.test(await main(page)), "The goal it fed is still there");
  await goTab(page, "chat"); await page.fill("#chatIn", "I'll finish it tomorrow"); await page.press("#chatIn", "Enter"); await page.waitForTimeout(200);
  check(!/hold me to it/i.test(await main(page)), "Chat doesn't ask about promises");
  await page.evaluate(() => change(() => { S.unit = "kg"; })); await page.waitForTimeout(300);
  check(await page.evaluate(() => S.promises.length === 1 && S.scr.limit === 90 && S.goals[0].cur === 1), "Promises, screen time and goal progress stay saved");
  const kept = await page.evaluate(p => [window.__store.get(p + "pv-worrydue1"), window.__store.get(p + "yl-2027")], priv);
  check(/fail physics/.test(kept[0].json) && Object.values(kept[1])[0].x === "A quiet old line", "The worry and the line stay in the account");
  const file = await page.evaluate(async () => { let b; const was = URL.createObjectURL; URL.createObjectURL = x => { b = x; return was.call(URL, x); }; downloadBackup(); URL.createObjectURL = was; return JSON.parse(await b.text()); });
  check(file.privateNotes.length === 1 && file.yearLines.length === 1 && file.data.promises.length === 1, "A backup still includes them");
  const back = await page.evaluate(f => { ylWipe(); pvWipe(); ylMerge(f.yearLines); return ylBackup().length; }, file);
  check(back === 1, "And restoring one brings them back");
};
export default () => group("removed features", { now: at(24, 20), mine: { subjects, goals, promises, scr }, theirs: {}, extra }, look);
