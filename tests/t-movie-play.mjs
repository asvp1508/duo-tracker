/* One second a day (Dec 24): another device, the movie itself, saving it as a file, deleting */
import { goTab, check, unlock, ME } from "./harness.mjs";
import { at, D, shot, group } from "./dec-days.mjs";
const P = `people/${ME.uid}/private/`;
/* three one-second clips, the middle one filmed the other way round */
const clips = page => page.evaluate(async days => { for (const [i, d] of days.entries()) {
  const w = i === 1 ? 640 : 360, h = i === 1 ? 360 : 640, c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d");
  const draw = () => { g.fillStyle = ["#d33", "#3a3", "#33d"][i]; g.fillRect(0, 0, w, h); g.fillStyle = "#fff"; g.fillRect((performance.now() / 5) % w, h / 2, 40, 40); };
  const iv = setInterval(draw, 30), s = c.captureStream(30), ac = new AudioContext(), o = ac.createOscillator(), out = ac.createMediaStreamDestination(); o.connect(out); o.start(); s.addTrack(out.stream.getAudioTracks()[0]); draw();
  await secSave(d, { blob: await mkRecord(s, 2e6), w, h, th: mkThumb(c, w, h) }); clearInterval(iv); ac.close(); } }, [D(21), D(22), D(24)]);
const colour = page => page.evaluate(() => { const c = document.querySelector("#mv canvas"), p = c.getContext("2d").getImageData(c.width / 2, c.height / 2 - 60, 1, 1).data; return "rgb"[[...p].slice(0, 3).indexOf(Math.max(p[0], p[1], p[2]))]; });

export default async function () {
  return group("movie playing", { now: at(24, 13), viewport: { width: 390, height: 844 } }, async page => {
    await goTab(page, "movie"); await clips(page); await page.waitForFunction(() => secDays().length === 3 && !SEC.busy && secDays().every(d => SEC.m[d].up), null, { timeout: 15000 });
    /* a new phone: nothing on it, everything comes from the account */
    await page.evaluate(async () => { (await secDb()).close(); await new Promise(k => { indexedDB.deleteDatabase("duoSeconds").onsuccess = k; }); });
    await page.reload(); await unlock(page); await goTab(page, "movie"); await page.waitForFunction(() => secDays().length === 3); check(true, "A new phone finds all three days");
    check(!(await page.evaluate(() => secLocal("2026-12-21"))), "without downloading the clips yet");
    await page.click('[data-act="secPlay"][data-id="2026"]'); await page.waitForTimeout(900); await shot(page, "play-title");
    const seen = []; let wide = 0;
    for (let k = 0; k < 90 && !(await page.$('[data-mv="again"]')); k++) { const x = await colour(page); if (seen.at(-1) !== x) { seen.push(x); if (x === "g" && !wide++) { await page.waitForTimeout(250); await shot(page, "play-wide"); } } await page.waitForTimeout(80); }
    check(/r.*g.*b/.test(seen.join("")), "Plays the days in order: " + seen.join("")); await shot(page, "play-end");
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 30000 }), page.click('[data-mv="save"]')]);
    check(/^one-second-a-day-2026\.(mp4|webm)$/.test(dl.suggestedFilename()), "Saves a file: " + dl.suggestedFilename()); if (process.env.SHOTS) await dl.saveAs(process.env.SHOTS + "/" + dl.suggestedFilename());
    /* plays the saved file to its end (browser-made WebM doesn't say how long it is) */
    const long = await page.evaluate(() => new Promise((k, no) => { const v = document.createElement("video"); v.muted = true; v.playbackRate = 2; v.onended = () => k(v.currentTime); v.onerror = () => no(new Error("saved file: " + v.error.message)); setTimeout(() => no(new Error("saved file never ended, at " + v.currentTime)), 15000); v.src = document.querySelector("#mv a").href; v.play(); }));
    check(long > 4.6 && long < 6.5, "with the title and all three days in it: " + long.toFixed(1) + "s");
    check(/Your movie is ready/.test(await page.textContent(".mv-msg")), "and says it's ready"); await shot(page, "play-saved");
    await page.click('[data-mv="close"]'); await page.click(`[data-id="${D(22)}"]`); await page.waitForSelector(".mv-view"); await page.waitForTimeout(400); await shot(page, "play-day");
    page.once("dialog", d => d.accept()); await page.click('[data-mv="del"]');
    await page.waitForFunction(k => !window.__store.has(k), P + "z-c-" + D(22)); check(await page.evaluate(() => secDays().length) === 2, "Deleting takes it off the wall and out of the account");
    await page.click(`[data-id="${D(24)}"]`); await page.waitForSelector(".mv-view"); await page.evaluate(() => rlLock()); check(!(await page.$("#mv")), "Locking the app closes the clip");
  });
}
