/* "Going to sleep" and "I'm awake" (Dec 25): one tap each, the right day, and forgetting either one */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";

const viewport = { width: 390, height: 844 }, base = { look: "clean", subjects };
const nights = page => page.evaluate(() => S.sleep.map(e => [e.date, e.bed, e.wake, +sleepHrs(e).toFixed(2)].join(" ")).join());
const e = (d, bed, wake) => ({ id: "n" + d, date: D(d), bed, wake, q: 4 });
const run = (name, now, mine, fn) => group(name, { now, viewport, mine: { ...base, ...mine }, theirs: {} }, fn);

export default async function () {
  let f = 0;
  f += await run("bed after midnight", at(24, 1, 52), {}, async page => {
    await goTab(page, "today"); await shot(page, "night-1"); await page.click('[data-act="snBed"]'); await shot(page, "night-2");
    check(await page.evaluate(() => snHM(S.abed)) === "01:52" && /Good night/.test(await main(page)), "One tap saves the bedtime");
    check(await page.evaluate(() => JSON.parse(partsOf(S).core).abed > 0), "It syncs, so the phone and laptop both have it");
    await page.click(".sncard summary"); await page.fill('.sncard [name="bed"]', "01:30"); await page.click(".sntimes button");
    check(await page.evaluate(() => snHM(S.abed)) === "01:30", "The bedtime can be fixed on its own");
    await page.click('[data-act="snWake"]');
    check(await nights(page) === "2026-12-24 01:30 01:52 0.37", "22 minutes counts");
  });
  f += await run("morning", at(24, 9, 10), { abed: at(23, 23, 40) }, async page => {
    await goTab(page, "today"); await page.click('[data-act="snWake"]'); await shot(page, "night-3");
    check(await nights(page) === "2026-12-24 23:40 09:10 9.5", "I'm awake logs the night under the day you woke up");
    await page.click('.snq [data-id="5"]');
    check(await page.evaluate(() => S.sleep[0].q === 5 && !S.abed) && !await page.$(".sncard"), "Rating it finishes the card");
  });
  f += await run("forgot to tap awake", at(24, 20), { abed: at(23, 1, 0) }, async page => {
    await goTab(page, "today"); await shot(page, "night-4");
    check(!await page.$('[data-act="snWake"]'), "A day later it asks for the time and doesn't log 43 hours");
    await page.fill('.sncard [name="wake"]', "08:30"); await page.click(".sntimes button");
    check(await nights(page) === "2026-12-23 01:00 08:30 7.5", "The night goes on the right day");
  });
  f += await run("wake time still to come", at(24, 7), { abed: at(24, 1) }, async page => {
    await goTab(page, "sleep"); await page.click(".sncard summary"); await page.fill('.sncard [name="wake"]', "08:00"); await page.click(".sntimes button");
    check(await nights(page) === "", "A wake-up time in the future isn't saved");
  });
  f += await run("back to bed", at(24, 9), { abed: at(24, 5, 30), sleep: [e(24, "01:00", "05:00")] }, async page => {
    await goTab(page, "sleep"); await page.click('[data-act="snWake"]');
    check(await nights(page) === "2026-12-24 01:00 09:00 7.5", "Going back to bed joins the night, minus the time you were up");
    await page.click("#undo"); check(await page.evaluate(() => S.abed > 0) && /01:00 05:00/.test(await nights(page)), "Undo puts it all back");
  });
  f += await run("nap", at(24, 17), { abed: at(24, 15), sleep: [e(24, "01:00", "08:00")] }, async page => {
    await goTab(page, "sleep"); await page.click('[data-act="snWake"]');
    check(await nights(page) === "2026-12-24 01:00 08:00 7", "A nap doesn't replace the night");
    await goTab(page, "today"); check(!await page.$(".sncard"), "Nothing on Today in the afternoon");
  });
  f += await run("logged by hand", at(24, 9), { abed: at(24, 1) }, async page => {
    await page.evaluate(() => FORMS.sleep({ date: calToday(), bed: "01:00", wake: "08:00", q: 3 }));
    check(await page.evaluate(() => !S.abed), "Logging the night yourself closes the open one");
  });
  return f;
}
