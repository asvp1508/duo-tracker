/* Two people with alerts on (plus an old account that moved) for the alert sender tests. S.text sends a text, S.core sets a planner. */
import { sender } from "./apps-script-fake.mjs";
export const MIN = 6e4;
export const setup = () => {
  const S = sender({
    "people/a": { name: "Arjun P" }, "people/b": { name: "Dee K" }, "people/old": { name: "Dee old" },
    "people/a/private/push": { tokens: [{ t: "A1", at: 1, dev: "iPhone" }], tz: "America/New_York" },
    "people/b/private/push": { tokens: [{ t: "B1", at: 1, dev: "iPhone" }, { t: "B2", at: 2, dev: "Mac" }] },
    "people/old/private/push": { tokens: [{ t: "OLD", at: 1, dev: "iPhone" }] },
    "people/a/parts/chat": { m: [], read: 0 }, "people/b/parts/chat": { m: [], read: 0 }, "people/b/parts/core": { json: "{}" }, "people/a/parts/core": { json: "{}" },
  });
  S.docs["people/b"].was = "old"; S.cache.remove("people");
  S.text = (who, x, more) => { S.now += 1000; S.docs[`people/${who}/parts/chat`].m.push({ id: "m" + S.now, t: S.now, x, ...more }); };
  S.core = (who, o) => { S.docs[`people/${who}/parts/core`] = { json: JSON.stringify(o) }; };
  return S;
};

export function runAll(T) {
  let fails = 0;
  for (const [n, f] of Object.entries(T)) try { f(); } catch (e) { fails++; console.log("  " + n + ": " + e.message); }
  return fails;
}
