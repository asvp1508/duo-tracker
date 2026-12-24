/* Study timelapse (Dec 24): films with Chromium's fake camera, makes the clip, keeps it on the device only */
import fs from "node:fs";
import { goTab, check, unlock } from "./harness.mjs";
import { subjects, main, shot, group } from "./dec-days.mjs";
import { film, pics } from "./lapse-camera.mjs";

export default async function () {
  let fails = 0;
  fails += await group("timelapse", { mine: { subjects } }, async page => {
    await page.context().grantPermissions(["camera", "microphone"]);
    await page.evaluate(() => { Object.assign(LPC, { gap: 100, max: 40, out: 30 }); window.confirm = () => true; });
    await goTab(page, "study"); check(/Study timelapse/.test(await main(page)), "The card is on the Study tab");
    await film(page); await shot(page, "lapse-setup");
    await page.click(".lpset [data-x]"); check(await page.evaluate(() => !LP.on && !document.querySelector(".lpset")), "Cancel turns the camera off again");
    await film(page); await page.click(".lpset .go"); await pics(page, 4);
    check(await page.evaluate(() => S.timer.subjectId === "s1" && LP.on.st.getAudioTracks().length === 0), "It starts the timer and films without sound");
    check(/Filming · \d+ pictures/.test(await page.textContent("#focus .lpfb")), "The focus screen says it's filming");
    await shot(page, "lapse-focus");
    check(await page.evaluate(() => !liveSafe() && !!document.querySelector("#timerPill .lprec")), "Updates can't reload the page mid-film, and the timer shows a red light");
    await page.evaluate(() => ACT.focusPause()); await page.waitForTimeout(700);
    const held = await page.evaluate(() => LP.on.keys.length); await page.waitForTimeout(1200);
    check(await page.evaluate(() => LP.on.keys.length) === held, "Pausing the timer pauses the filming");
    await page.evaluate(() => ACT.focusPause()); await page.waitForFunction(() => LP.on.gap > 100, null, { timeout: 40000 });
    check(await page.evaluate(() => LP.on.keys.length < 40), "A long session thins its pictures out");
    await pics(page, 26);
    await page.evaluate(() => { window.__tr = LP.on.st.getTracks()[0]; ACT.focusStop(); });
    check(await page.waitForFunction(() => __tr.readyState === "ended" && !LP.on, null, { timeout: 3000 }), "Ending the session turns the camera off");
    await page.waitForFunction(() => LP.clips.length === 1, null, { timeout: 30000 });
    const left = await page.evaluate(async () => [(await lpRun("frames", "readonly", s => s.count())), (await lpRun("jobs", "readonly", s => s.count()))]);
    check(left.join() === "0,0", "The pictures are deleted once the clip exists");
    check(!/lapse|poster|jpeg/i.test(await page.evaluate(() => JSON.stringify(S))), "Nothing about it goes into the synced data");
    await page.evaluate(() => document.getElementById("notebar")?.remove());
    await page.waitForSelector(".lpvid", { timeout: 5000 });
    await page.waitForFunction(() => { const v = document.querySelector(".lpvid"); return v.readyState >= 3 && v.videoWidth > 0; }, null, { timeout: 10000 });
    const [dur, sec] = await page.evaluate(() => [document.querySelector(".lpvid").duration, LP.clips[0].sec]);
    check(Math.abs(dur - sec) < .1 && dur > 2.4, "The clip plays, " + dur.toFixed(2) + "s");
    await shot(page, "lapse-clip");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click(".lpsave")]);
    check(/^calculus-timelapse-.*\.mp4$/.test(dl.suggestedFilename()), "Saves as " + dl.suggestedFilename());
    if (process.env.SHOTS) fs.copyFileSync(await dl.path(), process.env.SHOTS + "/clip.mp4");
    await page.reload(); await unlock(page); await goTab(page, "study");
    await page.waitForSelector(".lpclip img"); check(true, "The clip is still there after a reload"); await shot(page, "lapse-card");
    await page.evaluate(() => { window.confirm = () => true; }); await page.click(".lpclip"); await page.click(".lpplay [data-del]");
    await page.waitForFunction(() => !document.querySelector(".lpclip")); check(await page.evaluate(() => lpRun("clips", "readonly", s => s.count())) === 0, "Delete removes it");
  });
  return fails;
}
