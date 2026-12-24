/* AI spotter (Dec 24): a whole set through the real screen, from the Gym card to the logged set */
import { goTab, check } from "./harness.mjs";
import { at, main, shot, group } from "./dec-days.mjs";
import { addLifter } from "./spotter-sets.mjs";

/* the screen, with a made-up lifter in place of the tracker */
async function screen(page, name) {
  await page.context().grantPermissions(["camera", "microphone"]);
  await addLifter(page);
  await page.evaluate(() => { window.said = []; spTalk = t => said.push(t); window.F = setOf({ knee: 175 }, { knee: 88, lean: 35 }, { n: 3, secs: 1.2 }); let t0 = 0;
    spTracker = async (cpu, p) => { p(1); return { cpu, close() { window.trShut = true; }, see() { t0 = t0 || performance.now(); const o = F[Math.min(F.length - 1, Math.floor((performance.now() - t0) / 33.3))]; return pose(window.hideFeet ? { ...o, hide: [27, 28] } : o); } }; }; });
  await goTab(page, "gym"); check(/AI spotter/.test(await main(page)), "Card is on the Gym tab"); await shot(page, name + "-card");
  await page.click('[data-act="spPick"][data-id="Squat"]'); await page.evaluate(() => { window.hideFeet = true; });
  await page.click('[data-act="spOpen"]'); await page.waitForFunction(() => /see your feet/.test(document.getElementById("spSay").textContent), null, { timeout: 9000 }); check(true, "Says what it can't see");
  await page.evaluate(() => { window.hideFeet = false; });
  await page.waitForFunction(() => SP.C.reps.length === 3, null, { timeout: 15000 }); await shot(page, name + "-live");
  check((await page.textContent("#spN")) === "3" && (await page.evaluate(() => said.filter(x => /^\d$/.test(x)).join())) === "1,2,3", "Counts 1, 2, 3 on screen and out loud");
  await page.keyboard.press("t"); check(await page.evaluate(() => tab === "gym" && !!SP), "Shortcuts stay quiet"); 
  await page.click("#spDoneB"); await page.click('[data-act="spFix"][data-id="1"]'); await page.fill('#spForm [name="w"]', "60"); await shot(page, name + "-done");
  check(await page.evaluate(() => S.sets.length === 0 && document.documentElement.scrollWidth <= innerWidth), "Nothing is logged yet, and it fits");
  await page.click("#spForm .go"); const s = await page.evaluate(() => S.sets[0]);
  check(s.ex === "Squat" && s.w === 60 && s.r === 4 && s.part === "Legs" && s.ai.s >= 1, "Logs a normal set with my fixed count");
  check(await page.evaluate(() => /^Rest 0:0/.test(document.getElementById("spSet").textContent) || SP.sets === 1), "Rest clock runs for the next set");
  await page.keyboard.press("Escape"); check(await page.evaluate(() => !SP && !document.getElementById("spot") && window.trShut === true), "Esc closes it and stops the tracker");
  check(/Last time: 4 reps/.test(await main(page)), "Card remembers the last set");
  await page.evaluate(() => { spCamera = async () => { throw { name: "NotAllowedError" }; }; }); await page.click('[data-act="spOpen"]'); await page.waitForSelector("#spSheet h2");
  check(/camera is blocked/.test(await page.textContent("#spSheet")), "A blocked camera is explained"); await page.click('#spSheet [data-act="spClose"]');
}

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("spotter " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, page => screen(page, name));
  return fails;
}
