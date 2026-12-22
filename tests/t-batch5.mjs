/* Recently deleted, search, sync dot, storage card, CSV export, bug report, Canvas sync health */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("trash, search, settings tools", async () => {
    const { page, errors, done } = await openApp({ mine: { subjects: [{ id: "s1", name: "Chemistry", color: "#ff7a59" }],
      todos: [{ id: "t1", text: "Chem lab write-up", due: D(1), done: false }, { id: "t2", text: "Read chapter 4", due: D(2), done: false }],
      events: [{ id: "e1", title: "Chem unit test", date: D(5), type: "test", subjectId: "s1" }],
      canvasHelper: "https://script.google.com/macros/s/abc123/exec", canvasLast: now - 30 * H } });
    await page.waitForTimeout(800);
    check(await page.$("#sync.sd.ok"), "Sync word has a green dot when synced");
    check(/Canvas hasn't synced/.test(await page.textContent("#main")), "Today warns when Canvas hasn't synced for a day");
    await goTab(page, "todo"); await page.waitForTimeout(200);
    await page.evaluate(() => { const b = [...document.querySelectorAll('#main [data-act="delTodo"],#main [data-act="del"]')].find(x => x.dataset.id === "t1"); if (b) b.click(); else throw new Error("no delete button"); });
    await page.waitForTimeout(200);
    check(!(await state(page)).todos.some(t => t.id === "t1"), "Deleting a to-do removes it");
    await page.keyboard.press("/"); await page.waitForSelector("#srchIn");
    await page.fill("#srchIn", "chem"); await page.waitForTimeout(150);
    const res = await page.textContent("#srchOut");
    check(/Chem unit test/.test(res) && /Chemistry/.test(res) && !/lab write-up/.test(res), "Search finds the test and subject (deleted to-do is gone)");
    await page.screenshot({ path: "/tmp/b5-search.png" });
    await page.keyboard.press("Enter"); await page.waitForTimeout(300);
    check(!(await page.$("#srch")), "Enter opens the top result and closes search");
    await goTab(page, "settings"); await page.waitForTimeout(200);
    const st = await page.textContent("#main");
    check(/Recently deleted/.test(st) && /Chem lab write-up/.test(st), "Settings lists the deleted to-do");
    await page.click('[data-act="trashBack"][data-id="0"]'); await page.waitForTimeout(200);
    check((await state(page)).todos.some(t => t.id === "t1"), "Restore puts it back");
    check(/Storage/.test(st) && /KB of 1,024 KB/.test(st), "Storage card shows the size of the main record");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click('[data-act="csv"][data-id="todos"]')]);
    const p = await dl.path(); const txt = (await import("node:fs")).readFileSync(p, "utf8");
    check(/text,due,done/.test(txt) && /Read chapter 4/.test(txt), "CSV export downloads the to-dos");
    const [dl2] = await Promise.all([page.waitForEvent("download"), page.click('[data-act="bugSave"]')]);
    const rep = (await import("node:fs")).readFileSync(await dl2.path(), "utf8");
    check(/Duo Tracker problem report/.test(rep) && /todos 2/.test(rep), "Bug report downloads with app state");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
