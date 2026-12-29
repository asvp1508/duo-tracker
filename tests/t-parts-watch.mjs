/* Photos and voice notes cost a read each, so opening Duo and the listeners leave them alone, and nothing else goes missing */
import { openApp, ME, BUD, check } from "./harness.mjs";

export default async function () {
  const month = new Date().toISOString().slice(0, 7), extra = {};
  for (const u of [ME.uid, BUD.uid]) for (const id of ["ph-a", "vn-b"]) extra[`people/${u}/parts/${id}`] = { json: "[]", d: "x", t: Date.now() };
  const { page, errors, done } = await openApp({ extra, theirs: { nick: "Dhiya" } });
  const run = (f, a) => page.evaluate(f, a);
  try {
    await page.waitForTimeout(1200);
    const ids = await run(u => new Promise(ok => { const stop = partsWatch(u, s => { stop(); ok(s.docs.map(d => d.id)); }, () => ok([])); }), BUD.uid);
    check(ids.includes("core") && !ids.some(i => /^(ph|vn)-/.test(i)), "Listening skips photos and voice notes (" + ids.join() + ")");
    check(await run(async u => (await partsGet(u)).every(d => !/^(ph|vn)-/.test(d.id)), ME.uid), "So does opening");
    check(await run(() => ["call", "chat", "core", ...LOGS.map(k => k + "-2026-12"), ...LOGS.map(k => k + "-nodate")].every(i => i < "ph-" || (i >= "sets" && i < "vn-"))), "Every kind of log is inside one of the two halves");
    /* the logs of a version landing after its core */
    await run(([u, m]) => { S.food = []; const c = JSON.parse(window.__store.get(`people/${u}/parts/core`).json); c.updated = Date.now() + 1e4; const D = (id, json) => ({ id, data: () => ({ json }) });
      const core = D("core", JSON.stringify(c)); takeParts([core]); window.__n = S.food.length; takeParts([core, D("food-" + m, JSON.stringify([{ id: "late", date: m + "-01", name: "egg", kcal: 70 }]))]); }, [ME.uid, month]);
    check(await run(() => window.__n === 0 && S.food.some(f => f.id === "late")), "Logs that come after their core still get in");
    check(await run(async u => { PIC.a = null; picLoad(u, "a"); await new Promise(r => setTimeout(r, 100)); return !!PIC.a; }, BUD.uid), "A photo is fetched when it's shown");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
