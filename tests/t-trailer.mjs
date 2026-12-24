/* Your monthly trailer: numbers, the cut, the player, the music and the saved file. */
import { goTab, check } from "./harness.mjs";
import { at, D, group, main, shot } from "./dec-days.mjs";
import { trailerSeed } from "./trailer-seed.mjs";
const bright = page => page.evaluate(() => { const c = TRP.cv, d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 120) n++; return n; });

export default async function () {
  let fails = 0;
  fails += await group("month so far", { ...trailerSeed(), now: at(24, 18) }, async page => {
    const f = await page.evaluate(() => { const D = trData("2026-12"), F = trBuild(D); return { total: F.total, tot: D.tot / 36e5, sum: S.time.filter(e => e.start < Date.now()).reduce((a, e) => a + e.end - e.start, 0) / 36e5, gym: D.gymDays, best: D.days[D.bi], m: D.moments.map(m => m.t), duo: D.duo.ms / 6e4, bars: F.scenes.every(s => Number.isInteger(s.at / 1.25)) }; });
    check(f.total === 30 && f.bars, "A full month cuts to exactly 30 seconds, on the beat");
    check(Math.abs(f.tot - f.sum) < .01, "Hours match the study log: " + f.tot.toFixed(1));
    check(f.gym === 9 && f.best === "2026-12-18" && f.duo === 330, "Gym days, best day and time together are right");
    check(f.m[0] === "Sunrise hike" && f.m[1].startsWith("Squat, 225"), "Best moments: " + f.m.join(" | "));
    check(!/trailer is ready/.test(await main(page)), "No Today banner in the middle of a month");
    await goTab(page, "stats");
    await shot(page, "trailer-card");
    await page.click('[data-act="trailer"][data-id="2026-12"]');
    await page.waitForFunction(() => TRP && TRP.buf && TRP.on && TRP.at > .5, null, { timeout: 60000 });
    check(true, "It plays with music");
    const peak = await page.evaluate(() => { const d = TRP.buf.getChannelData(0); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return m; });
    check(peak > .2 && peak < 1, "Music is loud enough and doesn't clip: " + peak.toFixed(2));
    await page.keyboard.press("Space");
    check(await page.evaluate(() => !TRP.on), "Space pauses");
    for (const t of [4, 9, 11.5, 13.2, 19, 22, 29]) { await page.evaluate(t => trSeek(t), t); check(await bright(page) > 300, "Something on screen at " + t + "s"); }
    await shot(page, "trailer-player");
    await page.click('[data-tr="shape"]');
    check(await page.evaluate(() => TRP.cv.width < TRP.cv.height), "Switches from wide to tall");
    /* a short film, so saving doesn't take the test 30 seconds */
    const type = await page.evaluate(() => { TRP.film.scenes = TRP.film.scenes.slice(0, 1); TRP.film.total = 2; TRP.film.end = 99; return trType(); });
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 60000 }), page.click('[data-tr="save"]')]);
    check(/^my-december-2026\.(mp4|webm)$/.test(dl.suggestedFilename()), "Saves " + dl.suggestedFilename() + " (" + type + ")");
    check(await page.evaluate(() => TRP.file.size > 5000), "It has a video in it");
    await page.keyboard.press("Escape");
    check(!(await page.$("#trailer")), "Escape closes it");
  });

  fails += await group("new month", { ...trailerSeed(), now: new Date(2027, 0, 2, 18).getTime(), viewport: { width: 390, height: 844 } }, async page => {
    check(await page.evaluate(() => /Your December trailer is ready/.test(trBanner())), "Today offers last month's trailer in the first days of a new one");
    await page.evaluate(() => ACT.trailer("2026-12"));
    await page.waitForSelector("#trailer canvas");
    check(await page.evaluate(() => TRP.cv.width < TRP.cv.height && document.documentElement.scrollWidth <= innerWidth), "Tall on a phone, nothing sticks out");
    await page.evaluate(() => { trPause(); trSeek(28); });
    await shot(page, "trailer-phone");
    await page.evaluate(() => trClose());
    check(await page.evaluate(() => trBanner() === ""), "The banner goes once you've opened it");
  });

  fails += await group("thin month", { mine: { subjects: [], time: [], sleep: [{ id: "z", date: D(9), bed: "23:00", wake: "07:00" }] }, now: at(10, 12) }, async page => {
    await goTab(page, "stats");
    check(/Log a few more days/.test(await main(page)), "A nearly empty month says what's missing instead of playing nothing");
  });
  return fails;
}
