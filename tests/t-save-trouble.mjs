/* A save that fails says why, never claims "Synced" too early, goes again as soon as the server answers, and leaves the chat alone */
import { openApp, ME, check } from "./harness.mjs";

export default async function () {
  const { page, errors, done } = await openApp({ mine: { todos: [] } });
  const run = (f, a) => page.evaluate(f, a), word = () => run(() => document.getElementById("sync").textContent);
  const core = () => run(u => JSON.parse(window.__store.get(`people/${u}/parts/core`).json), ME.uid);
  const fail = (code, msg) => run(([code, msg]) => { window.__tx ??= db.runTransaction; db.runTransaction = () => Promise.reject(Object.assign(new Error(msg), { code })); }, [code, msg]);
  const heal = () => run(() => { db.runTransaction = window.__tx; });
  const add = id => run(id => change(() => { S.todos.push({ id, text: id }); }), id);
  try {
    await page.waitForTimeout(1500);
    await run(() => { window.__re = 0; const r = LIVE.relisten; LIVE.relisten = () => { window.__re++; r(); }; LIVE.fdb.disableNetwork = LIVE.fdb.enableNetwork = async () => {}; });

    await fail("unavailable", "x"); await add("a"); await page.waitForTimeout(1300);
    check(/sync failed \(no answer\)/.test(await word()), "No answer: it says so");
    check(await run(() => syncWord() === "Saving…"), "The server answering isn't called Synced while something waits");
    await heal(); await run(() => { clearTimeout(retryT); liveOk(); }); await page.waitForTimeout(400);
    check((await core()).todos.some(t => t.id === "a") && await word() === "Synced", "It goes again the moment the server answers");

    await fail("invalid-argument", 'The value of property "json" is longer than 1048487 bytes.'); await add("b"); await page.waitForTimeout(1300);
    check(/data too big/.test(await word()), "Too big: it says so");
    await page.click("#sync"); await page.waitForTimeout(300);
    check(/1 MB/.test(await run(() => document.getElementById("toast").textContent)) && !/^Synced/.test(await word()), "Tapping it explains, and doesn't pretend it's saved");
    await fail("resource-exhausted", "Quota exceeded."); await add("c"); await page.waitForTimeout(1300);
    check(/daily limit/.test(await word()), "Daily limit: it says so");
    await page.waitForTimeout(3300); check(await run(() => window.__re === 0), "The chat's listeners were never torn down for it");

    await heal(); await run(() => change(() => { S.food.push({ id: "odd", name: "egg", kcal: 70 }); })); await page.waitForTimeout(1500);
    const c = await core(), odd = await run(u => window.__store.get(`people/${u}/parts/food-nodate`), ME.uid);
    check(await word() === "Synced" && ["b", "c"].every(id => c.todos.some(t => t.id === id)) && /odd/.test(odd && odd.json), "One entry without a date doesn't block the rest, and is kept");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
