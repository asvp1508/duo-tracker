/* Talk with Duo, live voice (Dec 25): it knows the stats and dates, stays short, and never closes unless asked */
import { check } from "./harness.mjs";
import { at, D, group } from "./dec-days.mjs";
import { mine } from "./ask-seed.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, withKey } from "./voice-fake-mic.mjs";
import { fakeVoice } from "./jarvis-fake-voice.mjs";
import { fakeLive } from "./jarvis-fake-live.mjs";
export default () => group("jarvis live stays", { now: at(24, 13), mine, theirs: {} }, async page => {
  page.setDefaultTimeout(8000); await fakeGemini(page, () => D(24)); await fakeMic(page); await fakeVoice(page); await fakeLive(page); await withKey(page);
  const L = (f, a) => page.evaluate(f, a), listening = () => page.waitForFunction(() => JV && JV.live && JV.st === "listen"), call = (n, a) => L(([n, a]) => __live.call(n, a), [n, a]);
  await L(() => { __live.reply = "Hey."; jvOpen(); }); await listening();
  const sys = await L(() => __live.setups.at(-1).systemInstruction.parts[0].text), d = JSON.parse(sys.split("USER DATA (JSON):\n")[1].split("\n\nNOW ANSWER")[0]);
  check(/Unit 5: test.*in 15 days/.test(d.datesInOrder.join()) && d.study.thisWeekMin > 0 && d.sleep.last14.length && /2026-12-23\|75\|/.test(d.lastTwoMonths) && !d.history && !/reflections"/.test(sys), "It has my dates, study, sleep and every day"); console.log("      sends " + Math.round(sys.length / 4) + " tokens or so");
  check(/Mention nothing/.test(await L(() => __live.texts[0])), "After the morning it just says hey");
  await L(() => __live.hear("summarize my dates")); check((await call("do_in_app", { actions: '[{"type":"open","tab":"today"}]' })).error && await L(() => !JV.leave), "It can't send me to a tab instead of answering");
  check((await call("end_talk")).error && await L(() => !JV.leave), "It can't hang up on its own");
  check((await call("ask_logs", { question: "how much did I study for calc last week?" })).answer && (await call("ask_logs", { question: "why am I so tired lately" })).workItOutFrom.everyDay.includes("2026-12-20"), "A question about my logs always gets something to answer from");
  await L(() => { __live.talk("DBQ on January fifth, Unit 5 on the eighth."); }); await listening(); await page.waitForTimeout(700); check(await L(() => !!JV.live), "Still open after answering");
  await L(() => { __live.reply = ""; __live.hear("what's my bench"); JV.live.askAt = Date.now() - 8e3; }); await page.waitForFunction(() => /went quiet/.test(__live.texts.at(-1))); check(true, "Zoning out gets a nudge");
  await L(() => { window.__was = JV.live; JV.live.askAt = Date.now() - 8e3; }); await page.waitForFunction(() => JV.live && JV.live !== window.__was); check(/They just said: "what's my bench"/.test(await L(() => __live.texts.at(-1))), "Then a fresh line that still answers it");
  const hide = v => L(v => { Object.defineProperty(document, "hidden", { configurable: true, get: () => v }); document.dispatchEvent(new Event("visibilitychange")); }, v);
  await hide(true); await page.waitForTimeout(100); check(await L(() => !!JV && !!JV.live), "Looking at another window doesn't close it"); await hide(false);
  await L(() => { lastAct = Date.now() - 14 * 6e4; __live.hear(" hey"); }); check(await L(() => Date.now() - lastAct < 5e3), "Talking counts as using the app, so it doesn't lock");
  await L(() => { JV.live.askAt = 0; JV.live.last = Date.now() - 181e3; }); await page.waitForFunction(() => JV.st === "rest"); check(/mic is off/.test(await page.textContent(".jvhint")), "Three quiet minutes: mic off, screen stays");
  await L(() => { __live.reply = "Yo."; }); await page.click(".jvorb"); await listening(); await L(() => { __live.hear("ok bye"); __live.call("end_talk"); __live.talk("Later."); }); await page.waitForSelector("#jarvis", { state: "detached" }); check(true, "Saying bye closes it");
});
