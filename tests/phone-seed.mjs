/* A busy account for the phone tests: enough of everything to make long pages. busy(now) builds it for a set clock. */
const subjects = ["Calculus", "Chemistry", "English", "Physics"].map((name, i) => ({ id: "s" + i, name, color: "#4f8cff" }));
export function busy(now = Date.now()) {
  const day = d => { const x = new Date(now - d * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
  const mine = {
    subjects, todos: Array.from({ length: 14 }, (_, i) => ({ id: "t" + i, text: "To-do number " + i, due: day(1 - i), done: false })),
    events: Array.from({ length: 16 }, (_, i) => ({ id: "e" + i, title: "Test " + i, date: day(-1 - i), type: "test", subjectId: "s" + i % 4 })),
    time: Array.from({ length: 12 }, (_, i) => ({ id: "x" + i, cat: "Study", subjectId: "s" + i % 4, start: now - (i + 1) * 864e5, end: now - (i + 1) * 864e5 + 36e5 })),
    sleep: Array.from({ length: 12 }, (_, i) => ({ id: "z" + i, date: day(i + 1), bed: "23:30", wake: "07:00", q: 3 })),
  };
  const msgs = who => Array.from({ length: 40 }, (_, i) => i).filter(i => i % 2 === who).map(i => ({ id: "m" + i, t: now - (40 - i) * 4e5, x: "message " + i }));
  const extra = { "people/uMe/parts/chat": { json: "[]", m: msgs(0), read: now }, "people/uBud/parts/chat": { json: "[]", m: msgs(1), read: now } };
  return { mine, extra };
}
export const { mine, extra } = busy();
