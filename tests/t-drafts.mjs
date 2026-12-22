/* Unsent text (Dec 22): syncs, tab changes, the lock and reloads never lose it. */
import { openApp, goTab, unlock, check, BUD } from "./harness.mjs";
const mine = { subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }] };
const extra = { "people/uMe/parts/chat": { json: "[]", m: [], read: 1 }, "people/uBud/parts/chat": { json: "[]", m: [{ id: "a", t: Date.now() - 6e4, x: "hey" }], read: 1 } };
const CARE = '[data-form="care"] textarea';

export default async function () {
  let fails = 0;
  const { page, errors, done } = await openApp({ mine, theirs: { ...mine, nick: "Dhiya" }, extra, viewport: { width: 390, height: 780 } });
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };
  /* a real sync from the duo */
  const sync = n => page.evaluate(async ([uid, n]) => { const d = firebase.firestore().doc(`people/${uid}/parts/core`), o = JSON.parse((await d.get()).data().json); o.updated = Date.now(); o.water = { "2026-12-20": n }; await d.set({ json: JSON.stringify(o) }); }, [BUD.uid, n]);
  const state = q => page.evaluate(q => { const e = document.querySelector(q); return { v: e && e.value, on: document.activeElement === e }; }, q);

  await run("duo note", async () => {
    await goTab(page, "duo"); await page.click('[data-ph="2"]'); await page.click(CARE); await page.waitForTimeout(800);
    await page.keyboard.type("good luck on your "); await page.evaluate(q => { document.querySelector(q).mark = 1; }, CARE);
    await sync(3); await page.waitForTimeout(300); await page.keyboard.type("test today"); await sync(4); await page.waitForTimeout(300);
    const s = await state(CARE);
    check(s.v === "good luck on your test today" && s.on, "Duo note: a sync mid-sentence keeps the words and the cursor");
    check(await page.evaluate(q => document.querySelector(q).mark === 1, CARE), "The box itself isn't replaced, so the keyboard stays up");
    await page.evaluate(() => document.activeElement.blur()); await page.waitForTimeout(700);
    check(await page.evaluate(id => buddies[id].water["2026-12-20"] === 4 && !document.querySelector('[data-form="care"] textarea').mark && !TG.wait, BUD.uid), "The waiting update shows once you leave the box");
    check((await state(CARE)).v === "good luck on your test today", "The words are still there after that redraw");
    await goTab(page, "today"); await goTab(page, "duo");
    check((await state(CARE)).v === "good luck on your test today", "Still there after going to another tab");
    await page.evaluate(() => rlLock()); await page.waitForSelector("#rlGate input"); await page.fill("#rlGate input", "1234"); await page.click("#rlGate form button"); await page.waitForSelector("#rlGate", { state: "detached" });
    check((await state(CARE)).v === "good luck on your test today", "Still there after the lock");
    if (!(await page.isVisible(CARE))) await page.click('[data-ph="2"]');
    await page.click('[data-form="care"] button.go'); await page.waitForTimeout(300); await sync(5); await page.waitForTimeout(300);
    check((await state(CARE)).v === "" && await page.evaluate(() => S.care.some(c => c.text === "good luck on your test today")), "Sending works and empties the box for good");
  });
  await run("chat", async () => {
    await goTab(page, "chat"); await page.click("#chatIn"); await page.waitForTimeout(800); await page.keyboard.type("half a mess");
    await page.evaluate(() => { document.getElementById("chatIn").mark = 1; render(); }); await page.keyboard.type("age");
    check(await page.evaluate(() => { const e = document.getElementById("chatIn"); return e.mark === 1 && e.value === "half a message" && document.activeElement === e; }), "Chat: a background redraw doesn't touch the box");
    check(await page.evaluate(() => { render(); return !liveSafe(); }), "The app won't reload itself while you're typing");
    await page.waitForTimeout(400); await page.reload(); await unlock(page); await page.waitForSelector("#tabs [data-tab]"); await goTab(page, "chat"); await page.waitForTimeout(500);
    check((await state("#chatIn")).v === "half a message", "Chat: the message is still there after a reload");
    await page.click(".chatbar .go"); await page.waitForTimeout(400);
    check(await page.evaluate(() => /half a message/.test(document.getElementById("chatLog").textContent) && !document.getElementById("chatIn").value), "It sends");
    await goTab(page, "today"); await goTab(page, "chat"); check((await state("#chatIn")).v === "", "A sent message doesn't come back as a draft");
    check(await page.evaluate(() => !/half a message/.test(localStorage.getItem(KEY + ".drafts") || "")), "Nothing is left in storage");
  });
  if (errors.length) { fails++; console.log(errors.join("\n")); }
  await done(); return fails;
}
