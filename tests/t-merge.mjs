/* merge3: what two devices changed since their last shared copy, put together */
import { openApp, check } from "./harness.mjs";

export default async function () {
  const { page, errors, done } = await openApp();
  const m = (b, a, t, newer = true, name) => page.evaluate(([b, a, t, n, k]) => merge3(b, a, t, n, k), [b, a, t, newer, name]);
  const is = async (p, want, msg) => { const got = await p; check(JSON.stringify(got) === JSON.stringify(want), msg + (JSON.stringify(got) === JSON.stringify(want) ? "" : " got " + JSON.stringify(got))); };
  const A = { id: "a", t: "A" }, B = { id: "b", t: "B" }, C = { id: "c", t: "C" };
  try {
    await is(m([A], [A, B], [A, C]), [A, B, C], "Both sides added: both stay");
    await is(m([A, B], [B], [A, B, C]), [B, C], "Deleted here, added there");
    await is(m([A, B], [{ ...A, t: "new" }, B], [B]), [{ ...A, t: "new" }, B], "Edited here, deleted there: the edit stays");
    await is(m([A], [{ ...A, done: true }], [{ ...A, t: "renamed" }]), [{ id: "a", t: "renamed", done: true }], "Different edits to one item both land");
    await is(m({ x: 1, y: 1 }, { x: 2, y: 1 }, { x: 3, y: 5 }), { x: 2, y: 5 }, "Same value changed on both: the newer save wins");
    await is(m({ x: 1 }, { x: 2 }, { x: 3 }, false), { x: 3 }, "Or theirs, when theirs is newer");
    await is(m({ d: 2 }, { d: 3 }, { d: 4 }, true, "water"), { d: 5 }, "Water from both devices adds up");
    await is(m({ start: 5 }, { start: 5, seen: 9 }, null, true, "timer"), null, "A timer stopped on one device is stopped");
    await is(m({ start: 5 }, { start: 5 , seen: 9 }, { start: 8 }, true, "timer"), { start: 5, seen: 9 }, "Two different timers: the newer save wins");
    await is(m(null, { start: 7 }, null, true, "timer"), { start: 7 }, "A timer started here stays");
    await is(m([], [{ id: "1", extId: "e" }], [{ id: "2", extId: "e" }], true, "events"), [{ id: "1", extId: "e" }], "One Canvas date imported on both isn't doubled");
    await is(m([], [{ id: "1", start: 5, cat: "Study" }], [{ id: "2", start: 5, cat: "Study" }], false, "time"), [{ id: "2", start: 5, cat: "Study" }], "One timer stopped on both is logged once");
    await is(m(["a", "b"], ["b", "c"], ["a", "b", "d"]), ["b", "c", "d"], "Plain lists take both sides' changes");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
