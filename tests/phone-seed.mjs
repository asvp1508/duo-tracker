/* A busy account for the phone tests: enough of everything to make long pages. */
const day = d => { const x = new Date(Date.now() - d * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const subjects = ["Calculus", "Chemistry", "English", "Physics"].map((name, i) => ({ id: "s" + i, name, color: "#4f8cff" }));
export const mine = {
  subjects, todos: Array.from({ length: 14 }, (_, i) => ({ id: "t" + i, text: "To-do number " + i, due: day(1 - i), done: false })),
  events: Array.from({ length: 16 }, (_, i) => ({ id: "e" + i, title: "Test " + i, date: day(-1 - i), type: "test", subjectId: "s" + i % 4 })),
  time: Array.from({ length: 12 }, (_, i) => ({ id: "x" + i, cat: "Study", subjectId: "s" + i % 4, start: Date.now() - (i + 1) * 864e5, end: Date.now() - (i + 1) * 864e5 + 36e5 })),
  sleep: Array.from({ length: 12 }, (_, i) => ({ id: "z" + i, date: day(i + 1), bed: "23:30", wake: "07:00", q: 3 })),
};
const msgs = who => Array.from({ length: 40 }, (_, i) => i).filter(i => i % 2 === who).map(i => ({ id: "m" + i, t: Date.now() - (40 - i) * 4e5, x: "message " + i }));
export const extra = { "people/uMe/parts/chat": { json: "[]", m: msgs(0), read: Date.now() }, "people/uBud/parts/chat": { json: "[]", m: msgs(1), read: Date.now() } };
