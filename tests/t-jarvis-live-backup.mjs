/* Talk with Duo, live voice (Dec 25): what happens when Google's live models fail, and closing the line on lock */
import { check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, withKey } from "./voice-fake-mic.mjs";
import { fakeVoice } from "./jarvis-fake-voice.mjs";
import { fakeLive } from "./jarvis-fake-live.mjs";
export default () => group("jarvis live backup", { now: at(24, 9), mine: { subjects }, theirs: {} }, async page => {
  page.setDefaultTimeout(9000); await fakeGemini(page, () => D(24)); await fakeMic(page); await fakeVoice(page); await fakeLive(page); await withKey(page); const L = (f, a) => page.evaluate(f, a);
  await L(() => { __refuse = ["gemini-4-live", "gemini-3.1-flash-live-preview", "gemini-3.8-live"]; window.__said = []; jvOpen(); });
  await page.waitForFunction(() => JV.st === "listen" && !JV.live); check(/Good morning/.test(await L(() => window.__said.join(" "))), "No live voice: the basic one takes over");
  await L(() => { jvClose(); __refuse = []; lvBad.clear(); __live.reply = "Hey."; jvOpen(); }); await page.waitForFunction(() => JV.live && JV.st === "listen"); const first = await L(() => JV.live.model);
  await L(() => { JV.live.owe = Date.now() - 6e3; }); await page.waitForFunction(m => JV.live && JV.live.model !== m, first); check(/missed what they said/.test(await L(() => __live.texts.at(-1))), "A model that never hears me is swapped out");
  await L(() => { __refuse = []; lvBad.clear(); jvClose(); jvOpen(); }); await page.waitForFunction(() => JV.live); await L(() => rlLock()); check(await L(() => !JV && __live.open === 0), "Locking the app closes the line");
});
