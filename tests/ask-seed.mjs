/* Two months of made-up logs for the Ask Duo test. "Now" is Thursday Dec 24 2026, 1 PM. */
import { D } from "./dec-days.mjs";
const ms = (d, h, m = 0) => new Date(2026, 11, d, h, m).getTime();
const st = (d, h, min, subjectId, cat = "Study") => ({ id: "t" + d + h, cat, subjectId, start: ms(d, h), end: ms(d, h) + min * 6e4 });
const z = (d, bed, wake, q = 3) => ({ id: "z" + d, date: D(d), bed, wake, q });
export const mine = {
  subjects: [{ id: "s1", name: "AP Calculus BC", color: "#4f8cff" }, { id: "s2", name: "AP US History", color: "#ff8c4f" }],
  time: [st(3, 16, 60, "s1"), st(14, 16, 90, "s1"), st(15, 16, 30, "s2"), st(16, 16, 120, "s1"), st(21, 16, 60, "s2"), st(22, 16, 45, "s1"), st(23, 16, 75, "s1"), st(20, 15, 200, "", "Phone / screens"), st(-30, 16, 600, "s1")],
  sleep: [z(12, "23:00", "07:30", 5), z(18, "00:30", "06:30"), z(19, "23:30", "07:45", 4), z(20, "01:00", "06:00", 2), z(21, "23:15", "06:15"), z(22, "00:10", "06:10"), z(23, "22:45", "06:15"), z(24, "23:40", "06:20")],
  food: [["Oatmeal", 22, 300, 10], ["Chicken bowl", 22, 800, 150], ["Pepperoni pizza", 18, 900, 40], ["Chicken bowl", 23, 800, 60], ["Pizza slice", 23, 300, 12]].map(([name, d, kcal, p], i) => ({ id: "f" + i, name, date: D(d), kcal, p, c: 0, f: 0 })),
  water: { [D(22)]: 8, [D(23)]: 5 }, foodGoal: { kcal: 2400, p: 150 }, sleepGoal: 8, studyGoal: 60, unit: "lb",
  sets: [["Bench press", 10, 135, 8], ["Bench press", 21, 145, 5], ["Squat", 22, 185, 5], ["Squat", 8, 175, 5]].map(([ex, d, w, r], i) => ({ id: "g" + i, ex, date: D(d), w, r })),
  moves: [{ id: "m1", date: D(19), kind: "cardio", type: "Run", min: 30, dist: 3.1 }],
  todos: [{ id: "d1", text: "Lab report", due: D(20), done: false }, { id: "d2", text: "Email teacher", done: true, doneOn: D(23) }],
  events: [{ id: "e1", title: "Unit 5", type: "test", date: "2027-01-08", subjectId: "s1" }, { id: "e2", title: "DBQ", type: "test", date: "2027-01-05", subjectId: "s2" }, { id: "e3", title: "Unit 4", type: "test", date: D(11), subjectId: "s1" }],
  skills: [{ id: "k1", name: "Guitar", days: { [D(21)]: 1, [D(22)]: 1, [D(23)]: 1, [D(10)]: 1 } }],
  goals: [{ id: "o1", title: "Read 20 books", cur: 5, target: 20, unit: "books" }],
  money: [{ id: "c1", date: D(5), amt: 12.5, cat: "food", note: "Chipotle" }, { id: "c2", date: D(20), amt: 30, cat: "shop", note: "Hoodie" }, { id: "c3", date: D(21), amt: 50, in: true, cat: "other", note: "Gift" }],
};
