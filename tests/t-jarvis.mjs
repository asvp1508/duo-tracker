/* Talk with Duo (Dec 24): the spoken hello, answering back, starting the timer, asking before a text goes out */
import { check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, withKey } from "./voice-fake-mic.mjs";
import { fakeVoice } from "./jarvis-fake-voice.mjs";
const mine = { subjects, sleep: [{ id: "n1", date: D(24), bed: "01:00", wake: "07:00", q: 3 }], water: { [D(24)]: 4 }, events: [{ id: "e1", title: "calc homework", date: D(24), time: "23:59", type: "assignment", subjectId: "s1", w: "", remind: 1, done: false }] };
export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 800 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("jarvis " + name, { now: at(24, 9), mine, theirs: {}, viewport }, async page => {
      page.setDefaultTimeout(8000); const fake = await fakeGemini(page, () => D(24)); await fakeMic(page); await fakeVoice(page);
      const listening = () => page.waitForFunction(() => JV && JV.st === "listen" && JV.on && window.__sr.live), said = () => page.evaluate(() => { const s = window.__said.join(" "); window.__said = []; return s; });
      const tell = async t => { await listening(); await said(); await page.evaluate(t => window.__say(t), t); };
      const shot = n => process.env.SHOTS && page.screenshot({ path: `${process.env.SHOTS}/jarvis-${name}-${n}.png` });
      await page.click('.jvcard [data-act="jvOpen"]'); await listening(); let s = await said();
      check(/Good morning, .+ You slept 6 hours\. Calc homework is due at 11:59 PM\. Want me to start the Calculus timer\?/.test(s), "The hello: " + s); await shot("hello");
      await tell("add two waters"); await listening(); s = await said(); check(/6 of 8 glasses/.test(s) && await page.evaluate(() => S.water[today()]) === 6, "Water by voice, no key: " + s);
      await tell("undo that"); await listening(); check(/Undone/.test(await said()) && await page.evaluate(() => S.water[today()]) === 4, "Undo by voice");
      await tell("tell me a story about chem"); await page.waitForFunction(() => JV.st === "rest"); check(/Google key/.test(await said()) && !fake.bodies.length, "No key: it says so");
      await withKey(page); await page.evaluate(() => lsSet(".jvLive", 0)); fake.reply = () => "Sure.\n```actions\n[{\"type\":\"chat\",\"text\":\"on my way\",\"to\":\"Dhiya\"}]\n```";
      const sent = () => page.evaluate(() => JSON.stringify(window.__store.get("people/uMe/parts/chat") || {}).includes("on my way"));
      await page.click(".jvorb"); await tell("text dhiya on my way"); await listening(); s = await said(); check(/on my way\. Send it\?/.test(s) && !await sent(), "Reads a text back first: " + s); await shot("send");
      const sys = fake.bodies[0].b; check(sys.contents[0].role === "user" && /You are Krishna/.test(sys.systemInstruction.parts[0].text) && !/reflections"/.test(sys.systemInstruction.parts[0].text), "The AI gets the talk so far, not reflections");
      await tell("no"); await listening(); check(/not sent/.test(await said()) && !await sent(), "No means it isn't sent");
      await tell("text dhiya on my way"); await tell("yes"); await listening(); check(/Sent/.test(await said()) && await sent(), "Yes sends it");
      check(!await page.evaluate(() => window.__micOn), "The mic is off while it talks"); check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      await tell("that's all"); await page.waitForSelector("#jarvis", { state: "detached" }); check(true, "Saying that's all closes it");
      await page.evaluate(() => jvOpen()); await tell("yeah sure"); await page.waitForSelector("#focus"); check(await page.evaluate(() => S.timer.subjectId === "s1" && S.sess.ev === "e1" && !JV), "Yes starts the Calculus timer for that homework and gets out of the way");
      await page.evaluate(() => { stopTimer(true); document.getElementById("focus").remove(); S.sleep = []; jvOpen(); }); await listening(); check(/When did you fall asleep/.test(await said()), "Asks about sleep when it's missing");
      await tell("1 to 8"); await listening(); s = await said(); check(/Got it, 7 hours/.test(s) && /start the Calculus timer/.test(s) && await page.evaluate(() => S.sleep[0].bed === "01:00"), "Takes the answer and moves on: " + s);
      await page.evaluate(() => rlLock()); check(!await page.$("#jarvis") && !await page.evaluate(() => window.__sr.live), "Locking ends it");
    });
  return fails;
}
