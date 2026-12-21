/* Seven weeks of made-up logs for the PDF report test. */
const pad = n => String(n).padStart(2, "0");
const key = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
/* n days before the app's today, which starts at 3 AM */
const at = (n, h = 12, m = 0) => { const d = new Date(Date.now() - 3 * 36e5); d.setDate(d.getDate() - n); d.setHours(h, m, 0, 0); return d; };
export const day = n => key(at(n));
export const reflections = uid => ({ [`people/${uid}/private/r-${day(2)}`]: { date: day(2), mood: "4", went: "Secret worry about the test", change: "", text: "", updated: 5 } });

export function reportSeed() {
  const X = { nick: "Arjun", unit: "lb", foodGoal: { kcal: 2400, p: 150 }, waterGoal: 8, water: {}, food: [], sets: [], moves: [], sleep: [], time: [], todos: [], money: [],
    subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "AP Chemistry", color: "#22aa88" }],
    skills: [{ id: "k1", name: "Guitar", days: {} }, { id: "k2", name: "Code for 20 minutes", days: {} }],
    events: [{ id: "e1", title: "Unit test: derivatives", date: day(2), time: "09:00", type: "test", subjectId: "s1", done: true }], cardLog: { [day(1)]: 14 } };
  for (let n = 0; n < 50; n++) {
    if (n % 9 === 8) continue;
    const d = day(n), id = k => k + "id" + n;
    X.water[d] = 3 + n % 6;
    X.food.push({ id: id("a"), date: d, name: "Paneer wrap " + n, kcal: 540, p: 24, c: 61, f: 19, at: at(n, 12, 40).getTime() }, { id: id("b"), date: d, name: "Greek yogurt (honey) \\ granola", kcal: 310, p: 21, c: 38, f: 8 },
      { id: id("c"), date: d, name: n % 2 ? "Dosa 🥞 with పచ్చడి" : "Rice, dal, spinach and a very long description of dinner that has to wrap on to another line", kcal: 780, p: 32, c: 118, f: 17, at: at(n, 19, 20).getTime() });
    X.sleep.push({ id: id("s"), date: d, bed: "23:30", wake: "07:0" + n % 10, q: 4 });
    X.time.push({ id: id("t"), cat: "Study", subjectId: "s1", start: at(n, 16).getTime(), end: at(n, 17, 10).getTime(), note: "Chain rule – practice set “B”", ev: "e1" },
      { id: id("u"), cat: "Study", subjectId: "s2", start: at(n, 20).getTime(), end: at(n, 20, 45).getTime() }, { id: id("v"), cat: "Social", start: at(n, 18).getTime(), end: at(n, 18, 30).getTime() });
    if (n % 2 === 0) for (const r of [8, 8, 6]) X.sets.push({ id: id("g") + r + X.sets.length, date: d, ex: "Bench press", w: 135, r });
    if (n % 3 === 0) X.moves.push({ id: id("m"), date: d, kind: "sport", type: "Basketball", min: 40, int: "Hard" });
    X.todos.push({ id: id("d"), text: "Finish lab write-up", done: true, doneOn: d, subjectId: "s2" });
    X.skills[0].days[d] = 1; if (n % 3) X.skills[1].days[d] = 1;
    if (n % 5 === 0) X.money.push({ id: id("p"), date: d, amt: 12.5, cat: "ride", note: "Bus pass" });
  }
  X.kq = { n: { [day(1)]: { s: 4, g: "Calm", t: 1, line: "Stayed patient." } } };
  return X;
}
