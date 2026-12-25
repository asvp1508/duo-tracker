/* The alert sender: due dates at 7 AM and 5 PM, the test button, devices that are gone, and how many Firestore reads it uses. */
import { MIN, setup, runAll } from "./push-people.mjs";
import { check } from "./harness.mjs";
const T = {
  "due dates": () => {
    const S = setup(); S.core("a", { events: [{ title: "Essay", date: "2026-12-29" }, { title: "Bio unit 4", type: "test", date: "2026-12-29", time: "09:30" }, { title: "Done", date: "2026-12-29", done: true }], todos: [{ text: "essay!", due: "2026-12-29" }] });
    check(!S.tick().length, "2 PM: nothing"); S.now = Date.parse("2026-12-28T22:05:00Z"); const L = S.tick();
    check(L.length === 1 && L[0].token === "A1" && L[0].title === "2 things tomorrow" && L[0].body === "Test: Bio unit 4 at 9:30 AM, Essay", "5 PM: tomorrow's, tests first, no repeats");
    S.now += 5 * MIN; check(!S.tick().length, "only once"); S.now = Date.parse("2026-12-29T12:02:00Z"); check(S.tick()[0].title === "2 things today", "7 AM: today's");
  },
  "tests, dead devices and Firestore reads": () => {
    const S = setup(); S.docs["people/a/private/push"].test = S.now; check(S.tell("test").map(x => x.token).join() === "A1", "the test goes only to whoever asked"); check(!S.tell("test").length, "and only once");
    S.fcm = t => t === "B1" ? 404 : 200; S.text("a", "yo"); check(S.tell("chat").length === 1 && JSON.stringify(S.commits).includes("B1"), "a device that's gone is taken off the list");
    S.tick(); S.reads = 0; for (let i = 0; i < 288; i++) { S.now += 5 * MIN; S.cache.m.people ??= null; S.tick(); }
    check(S.reads < 3000, "a quiet day costs few Firestore reads (" + S.reads + ")");
  },
};
export default async () => runAll(T);
