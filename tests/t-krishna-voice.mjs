/* "Hey Duo" answered by Krishna: he's the voice you start with, his verses show on screen, and the Voice list switches to Duo and back. */
import { check } from "./harness.mjs";
import { at, D, subjects, group, shot } from "./dec-days.mjs";
import { useArt } from "./krishna-people.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, withKey } from "./voice-fake-mic.mjs";
import { fakeVoice } from "./jarvis-fake-voice.mjs";
import { fakeLive } from "./jarvis-fake-live.mjs";
const one = (name, viewport) => group("krishna voice " + name, { now: at(26, 16), mine: { subjects, theme: "gold" }, theirs: {}, viewport }, async page => {
  page.setDefaultTimeout(8000); await fakeGemini(page, () => D(26)); await fakeMic(page); await fakeVoice(page); await fakeLive(page); await withKey(page); await useArt(page);
  const L = (f, a) => page.evaluate(f, a), listening = () => page.waitForFunction(() => JV && JV.live && JV.st === "listen"), last = () => L(() => { const s = __live.setups.at(-1); return { v: s.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName, sys: s.systemInstruction.parts[0].text }; });
  await L(() => { authUser.email = "a@example.com"; __live.reply = "I am here."; jvOpen("hey"); }); await listening(); let s = await last();
  check(s.v === "Algieba" && /^You are Krishna/.test(s.sys) && !/You are Duo/.test(s.sys) && /VERSES/.test(s.sys) && /do_in_app/.test(s.sys), "Krishna answers, with his verses and everything Duo can do");
  check(/just "I am here\."/.test(await L(() => __live.texts[0])), "Called by name, he just says he's here");
  await L(() => { __live.hear("I'm scared about my calc test"); __live.talk("You are afraid of the mark, not the work. As I told Arjuna in chapter two, verse forty-seven, the work is yours, never its fruit. Give it one quiet hour tonight."); }); await listening();
  await page.waitForTimeout(500); check(/कर्मण्येवाधिकारस्ते/.test(await page.textContent("#jarvis .krv")), "The verse he names shows on screen"); await shot(page, "voice-" + name);
  check(await L(() => document.getElementById("jarvis").scrollWidth <= innerWidth), "Nothing runs off the side");
  await page.selectOption("#jvVoice", "live:Puck"); await page.waitForFunction(() => __live.setups.at(-1).generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName === "Puck"); await listening(); s = await last();
  check(/^You are Duo/.test(s.sys) && !/You are Krishna/.test(s.sys) && !(await page.isVisible(".krorb")), "Picking another voice brings Duo back");
  await page.selectOption("#jvVoice", "kr:Charon"); await page.waitForFunction(() => __live.setups.at(-1).generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName === "Charon"); await listening(); s = await last();
  check(/^You are Krishna/.test(s.sys) && await page.isVisible(".krorb"), "And Krishna again, in his deeper voice");
  await L(() => { jvClose(); window.__said = []; __refuse = ["gemini-4-live", "gemini-3.1-flash-live-preview", "gemini-3.8-live"]; jvOpen("hey"); }); await page.waitForFunction(() => JV && !JV.live && window.__said.length); check(/I am here/.test(await L(() => window.__said.join(" "))), "With no live voice, the basic one is still Krishna");
});
export default async () => (await Promise.all([one("laptop", { width: 1280, height: 860 }), one("phone", { width: 390, height: 844 })])).reduce((a, b) => a + b, 0);
