/* Test users and their seeded Firestore docs. */
export const ME = { uid: "uMe", email: "me@example.com", name: "Arjun Test" };
export const BUD = { uid: "uBud", email: "bud@example.com", name: "Dhiya Test" };

/* Same split as the app's partsOf(): food, sets, time and sleep live in monthly docs, the rest in "core". */
const LOGS = ["food", "sets", "time", "sleep"];
const ym = ms => { const d = new Date(ms); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); };
function partsFor(uid, X, now) {
  const core = { updated: now, ...X }, out = {};
  for (const k of LOGS) {
    for (const e of X[k] || []) { const id = k + "-" + (k === "time" ? ym(e.start) : String(e.date).slice(0, 7)); (out[id] = out[id] || []).push(e); }
    delete core[k];
  }
  const docs = { [`people/${uid}/parts/core`]: { json: JSON.stringify(core) } };
  for (const id in out) docs[`people/${uid}/parts/${id}`] = { json: JSON.stringify(out[id]) };
  return docs;
}
export function seedDocs({ mine = {}, theirs = {}, extra = {} } = {}) {
  const now = Date.now();
  return {
    [`people/${ME.uid}`]: { name: ME.name, email: ME.email, updated: now },
    ...partsFor(ME.uid, mine, now),
    [`people/${BUD.uid}`]: { name: BUD.name, email: BUD.email, updated: now },
    ...partsFor(BUD.uid, theirs, now),
    ...extra,
  };
}
