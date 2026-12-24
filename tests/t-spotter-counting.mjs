/* AI spotter (Dec 24): made-up lifters check the counting and the form calls */
import { check } from "./harness.mjs";
import { at, group } from "./dec-days.mjs";
import { addLifter } from "./spotter-sets.mjs";

const run = (page, name, rest, top, o) => page.evaluate(([n, a, b, o]) => runSet(n, setOf(a, b, o)), [name, rest, top, o]);
async function counting(page) {
  await addLifter(page);
  const is = async (msg, name, rest, top, want, o) => { const r = await run(page, name, rest, top, o), got = [r.reps, r.clean, r.says].join(" "); check(got === want, `${msg} (${got})`); };
  const stand = { knee: 175 }, front = { front: true };
  await is("5 good squats", "Squat", stand, { knee: 88, lean: 35 }, "5 5 ");
  await is("Shallow squats count but aren't clean", "Squat", stand, { knee: 118, lean: 25 }, "5 0 short");
  await is("Quarter squats don't count", "Squat", stand, { knee: 134, lean: 20 }, "0 0 half");
  await is("Chest dropping gets called", "Squat", stand, { knee: 90, lean: 58 }, "5 0 chest");
  await is("Dive-bombing gets called", "Squat", stand, { knee: 88, lean: 35 }, "5 0 fast", { secs: 1.6, out: .18 });
  await is("Deadlifts", "Deadlift", stand, { knee: 130, lean: 62 }, "5 5 ");
  await is("Romanian deadlifts", "Romanian deadlift", stand, { knee: 155, lean: 75 }, "5 5 ");
  await is("Lunges", "Lunges", stand, { knee: 92, lean: 8 }, "5 5 ");
  await is("Curls", "Bicep curl", { elbow: 165 }, { elbow: 45, raise: 15 }, "5 5 ");
  await is("Swinging and loose elbows on curls", "Bicep curl", { elbow: 165 }, { elbow: 45, raise: 55, lean: -20 }, "5 0 elbow,swing");
  await is("Push-ups", "Push-ups", { floor: true, elbow: 170 }, { elbow: 60 }, "5 5 ");
  await is("Sagging hips on push-ups", "Push-ups", { floor: true, elbow: 170, sag: .08 }, { elbow: 60 }, "5 0 sag");
  await is("Lateral raises", "Lateral raise", { ...front, raise: 10 }, { raise: 85 }, "5 5 ");
  await is("Lateral raises too high", "Lateral raise", { ...front, raise: 10 }, { raise: 125 }, "5 0 high");
  await is("Overhead press", "Overhead press", { ...front, raise: 40, elbow: 45 }, { raise: 165, elbow: 170 }, "5 5 ");
  await is("Walking up to the phone isn't a rep", "Squat", stand, { knee: 90, x: .9, size: 1.8 }, "0 0 ", { n: 1, tail: 0 });
  const mid = await page.evaluate(() => { const mv = SP_MOVES.Squat, C = spCounter(mv), F = setOf({ knee: 175 }, { knee: 88, lean: 35 }, { n: 3 }); F.forEach((o, i) => { const ms = 1e3 + i * 33.3; if (i % 9 === 4 || i % 9 === 5) C.miss(ms); else C.add(spFeatures(pose(o), 1, 0, "side"), ms); }); return C.reps.length; });
  check(mid === 3, "Losing you for a moment doesn't lose the rep");
  const tired = await page.evaluate(() => runSet("Squat", [...setOf({ knee: 175 }, { knee: 88, lean: 35 }, { n: 5 }), ...setOf({ knee: 175 }, { knee: 88, lean: 35 }, { n: 1, secs: 4.5, out: .3 }).slice(45)]).says);
  check(tired === "tired", "Says when you're slowing down");
}

export default () => group("spotter counting", { now: at(24, 13), mine: {}, theirs: {} }, counting);
