/* An afternoon of data for the desk mode tests */
import { at, D, subjects } from "./dec-days.mjs";
export const base = {
  subjects, studyGoal: 120, water: { [D(24)]: 4 }, todos: [{ id: "t1", ev: "e0", text: "Finish the related rates worksheet", due: D(25), subjectId: "s1" }, { id: "t2", text: "Pack for the trip", due: "" }],
  events: [{ id: "e0", title: "Related rates", date: D(25), type: "assignment", subjectId: "s1" }, { id: "e1", title: "Unit 4 test", date: D(28), type: "test", subjectId: "s1" }],
  sleep: [{ id: "z", date: D(24), bed: "23:30", wake: "07:00", q: 3 }], time: [{ id: "x", cat: "Study", subjectId: "s1", start: at(24, 9), end: at(24, 10, 20) }],
};
export const phone = { width: 844, height: 390 };
export const txt = (page, q) => page.textContent("#desk " + q);
