/* Talk with Duo, live voice (Dec 25): opens the line, does things while you talk and never texts without a yes */
import { check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, withKey } from "./voice-fake-mic.mjs";
import { fakeVoice } from "./jarvis-fake-voice.mjs";
import { fakeLive } from "./jarvis-fake-live.mjs";
const mine = { subjects, sleep: [{ id: "n1", date: D(24), bed: "01:00", wake: "07:00", q: 3 }], water: { [D(24)]: 4 }, events: [{ id: "e1", title: "calc homework", date: D(24), time: "23:59", type: "assignment", subjectId: "s1", w: "", remind: 1, done: false }] };
export default () => group("jarvis live", { now: at(24, 9), mine, theirs: {}, viewport: { width: 390, height: 844 } }, async page => {
  page.setDefaultTimeout(8000); await fakeGemini(page, () => D(24)); await fakeMic(page); await fakeVoice(page); await fakeLive(page); await withKey(page);
  const L = (f, a) => page.evaluate(f, a), listening = () => page.waitForFunction(() => JV && JV.live && JV.st === "listen"), call = (n, a) => L(([n, a]) => __live.call(n, a), [n, a]), act = o => call("do_in_app", { actions: JSON.stringify(o) });
  await L(() => { __refuse = ["gemini-4-live"]; __live.reply = "Six hours? Bold. Want the calc timer?"; jvOpen(); }); await listening();
  const s = await L(() => __live.setups.at(-1)), sys = s.systemInstruction.parts[0].text;
  check(await L(() => __live.setups.length) === 2 && s.model === "models/gemini-3.1-flash-live-preview", "Skips a model that won't open");
  check(s.generationConfig.responseModalities[0] === "AUDIO" && /You slept 6 hours/.test(await L(() => __live.texts[0])) && /"Calculus"/.test(sys) && /"type":"timer_start"/.test(sys) && !/```|reflections"/.test(sys), "It knows my day, not my reflections");
  check(/Bold/.test(await page.textContent(".jvsay")), "Its words show on screen"); await page.waitForFunction(() => __live.audio > 5); check(await L(() => __live.mime) === "audio/pcm;rate=16000", "The mic streams while the line is open");
  await L(() => __live.hear("add two waters")); let r = await act([{ type: "water", cups: 2 }]); check(r.waterToday === "6 of 8" && await L(() => S.water[today()]) === 6, "Logs while you talk");
  await call("undo_last"); check(await L(() => S.water[today()]) === 4, "Undo");
  if (process.env.SHOTS) { await L(() => __live.talk("Undone. Your secret's safe with me.")); await listening(); await page.screenshot({ path: process.env.SHOTS + "/live.png" }); }
  const sent = () => L(() => JSON.stringify(window.__store.get("people/uMe/parts/chat") || {}).includes("on my way"));
  await L(() => __live.hear("text dhiya")); r = await act([{ type: "chat", text: "on my way", to: "Dhiya" }]); check(r.waiting && !await sent(), "A text waits"); await L(() => __live.hear(" ok on my way"));
  check((await call("send_message")).error && !await sent(), "It can't send off the words that asked for it"); await L(() => __live.talk("On my way. Send it?")); await listening();
  await L(() => __live.hear("no wait")); check((await call("send_message")).error && !await sent(), "It can't send after a no"); await L(() => __live.talk("So, send it?")); await listening();
  await page.click('[data-act="jvYes"]'); check(await sent() && /They tapped Yes/.test(await L(() => __live.texts.at(-1))), "Tapping Yes sends it");
  await listening(); await L(() => __live.ws.got({ serverContent: { outputTranscription: { text: "Long story" }, modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm", data: btoa("\0".repeat(96000)) } }] } } })); await page.waitForTimeout(60);
  await L(() => __live.ws.got({ serverContent: { interrupted: true } })); check(await L(() => !JV.live.play.busy() && JV.st === "listen"), "Cutting in hushes it at once");
  await L(() => __live.drop()); check(await L(() => JV.st === "rest" && !JV.live), "A dropped line rests"); await page.click(".jvorb"); await listening(); check(/THE TALK SO FAR/.test(await L(() => __live.setups.at(-1).systemInstruction.parts[0].text)), "Tapping picks it back up where it was");
  await L(() => { __live.reply = ""; __live.hear("start calc"); }); await act([{ type: "timer_start", subject: "Calculus" }]); await L(() => __live.talk("Go get it.")); await page.waitForSelector("#focus");
  check(await L(() => S.timer.subjectId === "s1" && S.sess.ev === "e1" && !JV && __live.open === 0), "Starting the timer closes the talk, mic and line");
});
