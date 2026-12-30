/* Your duo leaves a note: a bar on every tab (chat too), a badge on Today, one ring, and never the words until you open it (Dec 30) */
import { goTab, check, ME, BUD } from "./harness.mjs";
import { shot, group } from "./dec-days.mjs";
const now = Date.parse("2026-12-31T20:00:00Z"), note = (id, text, t, more) => ({ id, to: ME.uid, text, gentle: false, at: t, ...more });
/* the note arrives the real way: their saved data changes and the listener hears it */
const arrive = (page, L) => page.evaluate(async ([b, L]) => {
  const r = firebase.firestore().doc(`people/${b}/parts/core`), d = (await r.get()).data(), j = JSON.parse(d.json);
  j.care = L; await r.set({ ...d, json: JSON.stringify(j) });
}, [BUD.uid, L]).then(() => page.waitForTimeout(400));
const bar = page => page.evaluate(() => { const b = document.getElementById("cnBar"), r = b.getBoundingClientRect(); return !b.hidden && r.height > 30 && r.top >= 0 && r.bottom < innerHeight && document.documentElement.scrollWidth <= innerWidth ? b.textContent : ""; });

export default async function () {
  let fails = 0;
  const old = note("old", "from before", Date.parse("2026-12-29T20:00:00Z"));
  for (const look of ["clean", "full"]) for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group(`note alert ${look} ${name}`, { now, mine: { look }, theirs: { nick: "Radha", care: [old] }, viewport }, async page => {
      const badge = () => page.evaluate(() => document.getElementById("cnBadge")?.textContent || "");
      check(!await bar(page) && !await badge(), "Notes from before this don't ring");
      await page.evaluate(() => { window.rings = 0; const was = ping; ping = k => { rings++; was(k); }; });
      await goTab(page, "chat"); await page.fill("#chatIn", "half a mess"); await page.focus("#chatIn");
      await arrive(page, [old, note("n1", "secret words", now)]);
      check(/Dhiya left you something/.test(await bar(page)), "It shows in the middle of texting");
      check(await page.inputValue("#chatIn") === "half a mess" && await page.evaluate(() => document.activeElement.id) === "chatIn", "What you were typing stays, cursor too");
      check(await badge() === "1", "Today has a badge"); await shot(page, `${look}-${name}-chat`);
      for (const t of ["study", "food", "duo", "settings", "today"]) { await goTab(page, t); check(await bar(page), "The bar shows on " + t); }
      check(!/secret words/.test(await page.innerHTML("body")), "The words are nowhere until it's opened"); await shot(page, `${look}-${name}-today`);
      check(await page.evaluate(() => rings) === 1, "It rings once");
      await page.evaluate(() => scrollTo(0, 9999)); check(await bar(page), "It stays while scrolling");
      await goTab(page, "chat"); await page.click("#cnBar button"); await page.waitForTimeout(300);
      check(await page.evaluate(() => tab) === "today" && await page.isVisible('.care-x:text("secret words")'), "Open takes you to the note"); await shot(page, `${look}-${name}-open`);
      check(!await bar(page) && !await badge(), "Then the bar and badge are gone");
      await page.waitForTimeout(2500);
      check(await page.evaluate(async u => JSON.parse((await firebase.firestore().doc(`people/${u}/parts/core`).get()).data().json).careSeen.join(), ME.uid) === "n1", "Your other devices know it's opened");
      await goTab(page, "study"); await arrive(page, [old, note("n2", "one more", now + 1e3)]); check(await bar(page), "A second note alerts again");
      await arrive(page, [old]); check(!await bar(page) && !await badge(), "Taking it back clears the alert");
    });
  fails += await group("note alert, morning and lock", { now, mine: { look: "clean" }, theirs: { nick: "Radha", care: [note("m", "rise", now, { mo: "2027-01-01" })] } }, async page => {
    check(/left you a morning note/.test(await bar(page)), "A morning note alerts too");
    await page.click("#cnBar button"); await page.waitForTimeout(200);
    check(!await bar(page) && !/rise/.test(await page.innerHTML("#main")) && /left you a morning note/.test(await page.textContent("#main")), "And still waits for sleep to be logged");
    await arrive(page, [note("n3", "x", now)]); await page.evaluate(() => { rlOpen = false; render(); });
    check(!await bar(page), "Nothing shows on the passcode screen");
  });
  return fails;
}
