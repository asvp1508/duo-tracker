/* A newer note never hides behind an older one on the clean Today, which shows one card at a time (Dec 30) */
import { check, ME } from "./harness.mjs";
import { group } from "./dec-days.mjs";
const now = Date.parse("2026-12-31T20:00:00Z"), note = (id, text, at) => ({ id, to: ME.uid, text, gentle: false, at });
const bar = page => page.isVisible("#cnBar button");

export default async function () {
  let fails = 0;
  /* what happened on Dec 30: an older note she kept was the one card Today showed, and the new one waited behind "more reminders" */
  const kept = note("kept", "older note", Date.parse("2026-12-24T18:00:00Z")), sent = note("sent", "newer note", Date.parse("2026-12-30T18:45:00Z"));
  fails += await group("note alert, behind an older note", { now, mine: { look: "clean" }, theirs: { care: [kept, sent] }, viewport: { width: 390, height: 844 } }, async page => {
    check(await bar(page), "The newer note alerts"); await page.click("#cnBar button"); await page.waitForTimeout(200);
    check(await page.textContent("#main .care-x") === "newer note", "And it's the one that shows");
    await page.evaluate(() => { S.careSeen = []; buddies[buddyIds()[0]].care[1].at = CN_FROM - 1; render(); });
    check(await page.textContent("#main .care-x") === "newer note", "Without the alert too, the newest comes first");
  });
  return fails;
}
