/* One account on two devices: a device that's behind can't overwrite what the other saved, and an unsaved change survives a restart */
import { openApp, ME, check } from "./harness.mjs";

export default async function () {
  const { page, errors, done } = await openApp({ mine: { todos: [{ id: "t0", text: "base" }] } });
  const run = (f, a) => page.evaluate(f, a), core = () => run(u => JSON.parse(window.__store.get(`people/${u}/parts/core`).json), ME.uid);
  /* the other device saves, and this one doesn't hear about it */
  const other = (id, food) => run(([u, id, food]) => { const k = `people/${u}/parts/core`, c = JSON.parse(window.__store.get(k).json); c.todos.push({ id, text: id }); c.updated = Date.now() + 5; window.__store.set(k, { json: JSON.stringify(c) });
    if (food) window.__store.set(`people/${u}/parts/food-${today().slice(0, 7)}`, { json: JSON.stringify([{ id: food, date: today(), name: "egg", kcal: 70 }]) }); }, [ME.uid, id, food]);
  try {
    await page.waitForTimeout(1500);
    await other("laptop", "f1"); await run(() => change(() => { S.todos.push({ id: "phone", text: "phone" }); S.water[today()] = 2; }));
    await page.waitForTimeout(1800); let c = await core();
    check(["t0", "laptop", "phone"].every(id => c.todos.some(t => t.id === id)) && Object.values(c.water).includes(2), "Both devices' changes are in the cloud");
    check(await run(() => S.todos.length === 3 && S.food.length === 1 && !isDirty()), "And on this device, food too");

    await run(() => { window.__tx = db.runTransaction; db.runTransaction = () => Promise.reject(Object.assign(new Error("x"), { code: "unavailable" })); change(() => { S.todos = S.todos.filter(t => t.id !== "t0"); S.todos.push({ id: "offline", text: "offline" }); }); });
    await page.waitForTimeout(1200); await other("later");
    check(await run(() => isDirty() && /failed/.test(document.getElementById("sync").textContent) && lsGet(".basep", null).p.core.includes("t0")), "No connection: it says so and keeps what it needs to merge");
    const docs = await run(() => [...window.__store].filter(([k]) => /parts/.test(k)));
    await run(d => { S = blank(); S = fix(JSON.parse(localStorage.getItem(KEY))); db.runTransaction = window.__tx; clearTimeout(retryT); openParts(d.map(([k, v]) => ({ id: k.split("/").pop(), data: () => v }))); }, docs);
    await page.waitForTimeout(500); c = await core();
    check(c.todos.map(t => t.id).sort().join() === "laptop,later,offline,phone", "Opened again: added, deleted and the other device's change are all right");
    check(await run(() => !isDirty() && lsGet(".basep", 0) === 0), "Then nothing is waiting");

    await run(() => { change(() => { S.water[today()] = 7; }); Object.defineProperty(document, "hidden", { value: true, configurable: true }); document.dispatchEvent(new Event("visibilitychange")); });
    await page.waitForTimeout(150); check(Object.values((await core()).water).includes(7), "Locking the phone right after a tap still sends it");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
