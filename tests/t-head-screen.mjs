/* Head control (Dec 24): the real screen, with a made-up head in place of the camera */
import { goTab, check } from "./harness.mjs";
import { at, subjects, shot, group } from "./dec-days.mjs";
const cards = [1, 2, 3].map(i => ({ id: "c" + i, sid: "s1", q: "Question " + i, a: "Answer " + i, box: 0, due: "2026-12-01", n: 0, at: 1 }));

async function screen(page, name) {
  await page.evaluate(() => { window.face = { pitch: -5, roll: 0 }; nodCamera = async () => document.createElement("canvas").captureStream ? Object.assign(document.createElement("canvas"), { width: 64, height: 48 }).captureStream(30) : null;
    Object.defineProperty(HTMLMediaElement.prototype, "readyState", { get: () => 4 }); Object.defineProperty(HTMLVideoElement.prototype, "videoWidth", { get: () => 64 });
    nodTracker = async (cpu, p) => { p(1); return { cpu, close() { window.shut = true; }, see: () => window.face }; }; });
  const says = re => page.waitForFunction(s => new RegExp(s).test(document.querySelector(".nod-say").textContent), re, { timeout: 9000 });
  const head = (pitch, roll) => page.evaluate(f => { window.face = f; }, { pitch, roll });
  await goTab(page, "cards"); await shot(page, name + "-card"); await page.click('[data-act="cardGo"][data-id="s1"]');
  await page.click('[data-act="nodStart"]'); await says("Nod to flip"); await shot(page, name + "-front");
  await head(-20, 0); await page.waitForTimeout(250); await head(-5, 0); await page.waitForSelector(".fcard.flip"); check(true, "A nod flips the card");
  await says("Lean right"); await page.waitForTimeout(700); await shot(page, name + "-back"); await head(-5, 24); await page.waitForFunction(() => ui.review.i === 1); await head(-5, 0);
  check(await page.evaluate(() => S.cards.filter(c => c.box === 1).length === 1 && !ui.review.flip), "Leaning right marks it Good and brings the next card");
  await page.evaluate(() => { ACT.cardStop(); }); await goTab(page, "study"); await says("Tilt your head");
  check(await page.evaluate(() => !!HEAD && /Head control/.test(document.getElementById("main").textContent)), "Stays on when you change tabs");
  const y = () => page.evaluate(() => Math.round(nodScroller().scrollTop)); await head(-20, 0); await page.waitForTimeout(1600); const y1 = await y(); await head(-5, 0); await page.waitForTimeout(500); const y2 = await y(); await page.waitForTimeout(400);
  check(y1 > 60 && (await y()) === y2, "Tilting scrolls the page, and it stops when you look level (" + y1 + ")"); await shot(page, name + "-study");
  check(await page.evaluate(() => !liveSafe() && document.documentElement.scrollWidth <= innerWidth), "An update waits, and it fits");
  await page.evaluate(() => { spTracker = async () => new Promise(() => {}); spCamera = async () => { throw { name: "NotAllowedError" }; }; spOpen("Squat"); });
  check(await page.evaluate(() => !HEAD && !document.getElementById("nod") && window.shut), "Opening the gym spotter turns it off"); await page.evaluate(() => spClose());
  await page.evaluate(() => { nodCamera = async () => { throw { name: "NotAllowedError" }; }; nodStart(); }); await page.waitForFunction(() => !HEAD);
  check(/camera is blocked/.test(await page.textContent("#toastMsg")), "A blocked camera is explained");
}

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("head " + name, { now: at(24, 13), mine: { subjects, cards }, theirs: {}, viewport }, page => screen(page, "head-" + name));
  return fails;
}
