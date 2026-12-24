/* A made-up December and a few January days for the trailer test (the app's clock is set by the test). */
import { at, D } from "./dec-days.mjs";
const H = 36e5;
export function trailerSeed() {
  const X = { nick: "Arjun", unit: "lb", waterGoal: 8, water: {}, sets: [], moves: [], sleep: [], time: [], todos: [], events: [], cardLog: {},
    subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "AP Chemistry", color: "#22aa88" }, { id: "s3", name: "English", color: "#d977c8" }],
    skills: [{ id: "k1", name: "Guitar", days: {} }], bucket: [{ id: "b1", text: "Sunrise hike", at: at(8, 12), done: at(20, 9), note: "Freezing but worth it" }] };
  const theirs = { nick: "Dhiya", subjects: [{ id: "t1", name: "Biology", color: "#4f8cff" }], time: [] };
  for (let d = 7; d <= 31; d++) {
    const hrs = d === 18 ? 5.2 : d % 7 === 6 ? 0 : 1 + (d * 37 % 29) / 10;
    if (hrs) X.time.push({ id: "t" + d, cat: "Study", subjectId: ["s1", "s1", "s2", "s3"][d % 4], start: at(d, 16), end: at(d, 16) + hrs * H });
    if (d % 3 === 0) { theirs.time.push({ id: "u" + d, cat: "Study", subjectId: "t1", start: at(d, 16, 10), end: at(d, 17, 5) }); X.cardLog[D(d)] = 15; }
    if (d % 2) X.sets.push({ id: "g" + d, date: D(d), ex: "Squat", w: 185 + (d - 7) * 2.5, r: 5 });
    X.sleep.push({ id: "z" + d, date: D(d), bed: "23:30", wake: d % 5 ? "07:10" : "06:00", q: 4 });
    for (let i = 0; i < d % 4 + 1; i++) X.todos.push({ id: "d" + d + i, text: "Thing " + i, done: true, doneOn: D(d) });
    if (d < 24) X.skills[0].days[D(d)] = 1;
  }
  X.events.push({ id: "e1", title: "Calc unit 4", type: "test", date: D(16), subjectId: "s1", done: true });
  return { mine: X, theirs };
}
