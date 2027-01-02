/* Someone with a bit of everything, for the clean layout tests. A test that pins the app's clock asks for mineAt(that time), so the dates match. */
export const mineAt = now => { const day = d => { const x = new Date(now + d * 864e5 - 3 * 36e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
return {
  look: "clean",
  subjects: [{ id: "s0", name: "Calculus", color: "#4f8cff" }, { id: "s1", name: "English", color: "#e6a23c" }],
  skills: [{ id: "k0", name: "Guitar", days: {} }],
  todos: ["Lab write-up", "Email teacher", "Return book", "Pack bag", "Buy pens"].map((text, i) => ({ id: "t" + i, text, due: day(i < 2 ? 0 : 3), done: false })),
  events: [{ id: "e0", title: "Calculus test", date: day(3), type: "test", subjectId: "s0" }, { id: "e1", title: "English essay", date: day(1), type: "assignment", subjectId: "s1" }],
  food: [{ id: "f0", name: "Eggs", kcal: 300, p: 20, date: day(0) }],
  time: [{ id: "x0", cat: "Study", subjectId: "s0", start: now - 864e5, end: now - 864e5 + 36e5 }],
}; };
export const mine = mineAt(Date.now());
export const theirs = { ...mine, nick: "Dhiya" };
/* cards on Today that you can see: the reminders box counts as one */
export const cards = page => page.evaluate(() => document.querySelectorAll("#hero,.ly-grid .stack>*").length);
export const seen = (page, q) => page.evaluate(q => [...document.querySelectorAll(q)].some(e => e.getClientRects().length), q);
