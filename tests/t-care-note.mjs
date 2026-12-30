/* Notes from your duo stay on Today until you remove them (Dec 24). */
import { openApp, goTab, check, ME, BUD } from "./harness.mjs";
const at = s => Date.parse(s), day = 864e5;

export default async function () {
  let fails = 0;
  const sent = at("2026-12-23T09:04:00Z"), note = (id, text, t, gentle = false) => ({ id, to: ME.uid, text, gentle, at: t });
  const theirs = { nick: "Radha", care: [note("old", "ran out weeks ago", at("2026-12-20T15:00:00Z")), note("n1", "read this whenever", sent), note("n2", "easy day", sent + 6e4, true), note("n3", "", sent + 12e4, true)] };
  const { page, errors, done } = await openApp({ mine: {}, theirs, now: sent + 3 * day });
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };
  const texts = () => page.$$eval("#main .care .care-x", l => l.map(e => e.textContent));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

  await run("reader", async () => {
    await goTab(page, "today");
    check(same(await texts(), ["easy day", "read this whenever"]), "Three days later both notes are still on Today, newest first, the long-gone one isn't");
    check(/Left for you on .*Dec 23/.test(await page.textContent(".care-h")), "An older note says which day it was left");
    check(await page.evaluate(() => !gentle()), "The gentle day itself still ends with the day");
    await page.click('[data-act="careGone"][data-id="n2"]'); await page.waitForTimeout(200);
    check(same(await texts(), ["read this whenever"]), "Remove takes away only that note");
    await page.click("#undo"); await page.waitForTimeout(200);
    check((await texts()).length === 2, "Undo brings it back");
    await page.click('[data-act="careGone"][data-id="n2"]'); await page.waitForTimeout(2500);
    await page.evaluate(() => localStorage.removeItem(KEY + ".careHide"));
    check(await page.evaluate(async u => JSON.parse((await firebase.firestore().doc(`people/${u}/parts/core`).get()).data().json).careGone.includes("n2"), ME.uid), "The removal is saved to your account, so other devices follow");
  });
  await run("writer", async () => {
    await page.evaluate(([b, t]) => { S.care = [{ id: "a", to: b, text: "still unread", gentle: false, at: t }, { id: "b", to: b, text: "they removed this", gentle: false, at: t }]; buddies[b].careGone = ["b"]; careAdd(b, "new one", false); }, [BUD.uid, sent]);
    check(same(await page.evaluate(() => S.care.map(c => c.text)), ["still unread", "new one"]), "Leaving another note keeps earlier ones they haven't removed");
    check(same(await page.evaluate(b => careOut(b).map(c => c.text), BUD.uid), ["still unread", "new one"]), "You can still see and take back both");
  });
  if (errors.length) { fails++; console.log(errors.join("\n")); }
  await done(); return fails;
}
