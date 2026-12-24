/* Shared by the Sunday reset tests: one Sunday (Dec 27, 2026) with old, new and undated to-dos and a test coming up. */
import { at, D, subjects } from "./dec-days.mjs";

const todo = (id, text, due, x) => ({ id, text, due, subjectId: "", pri: false, done: false, doneOn: "", at: at(10, 12), ...x });
export const mine = () => ({
  subjects, goals: [{ id: "g1", title: "Read 12 books", cur: 4, target: 12, unit: "books" }],
  time: [{ id: "t1", cat: "Study", subjectId: "s1", start: at(22, 16), end: at(22, 18) }],
  todos: [todo("late", "Return library book", D(20)), todo("old", "Clean desk", ""), todo("idea", "Learn guitar", ""), todo("new", "Buy pens", "", { at: at(26, 12) }), todo("due", "Email teacher", D(28))],
  events: [{ id: "e1", title: "Limits test", date: D(31), time: "", type: "test", subjectId: "s1", remind: 3, done: false }],
});
export const T = page => page.textContent("#sunr");
export const next = async page => { await page.click('#sunr [data-act="sunGo"][data-id="1"]'); await page.waitForTimeout(80); };
