/* Someone with a bit of everything, for the clean layout tests. */
const day = d => { const x = new Date(Date.now() + d * 864e5 - 3 * 36e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
export const mine = {
  look: "clean",
  subjects: [{ id: "s0", name: "Calculus", color: "#4f8cff" }, { id: "s1", name: "English", color: "#e6a23c" }],
  skills: [{ id: "k0", name: "Guitar", days: {} }],
  todos: ["Lab write-up", "Email teacher", "Return book", "Pack bag", "Buy pens"].map((text, i) => ({ id: "t" + i, text, due: day(i < 2 ? 0 : 3), done: false })),
  events: [{ id: "e0", title: "Calculus test", date: day(3), type: "test", subjectId: "s0" }, { id: "e1", title: "English essay", date: day(1), type: "assignment", subjectId: "s1" }],
  food: [{ id: "f0", name: "Eggs", kcal: 300, p: 20, date: day(0) }],
  time: [{ id: "x0", cat: "Study", subjectId: "s0", start: Date.now() - 864e5, end: Date.now() - 864e5 + 36e5 }],
};
/* for a test whose clock is always Dec 31 (t-looks): to-dos due around that day, and not around the real today */
export const dec31 = { ...mine, lw: undefined, todos: mine.todos.map((t, i) => ({ ...t, due: i < 2 ? "2026-12-31" : "2027-01-03" })) };
export const theirs = { ...mine, nick: "Dhiya" };
/* cards on Today that you can see: the reminders box counts as one */
export const cards = page => page.evaluate(() => document.querySelectorAll("#hero,.ly-grid .stack>*").length);
export const seen = (page, q) => page.evaluate(q => [...document.querySelectorAll(q)].some(e => e.getClientRects().length), q);
