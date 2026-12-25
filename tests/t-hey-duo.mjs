/* "Hey Duo" (Dec 25): opens the talk, does what follows, listens on the device only, stays out of other mic features' way */
import { check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { withKey } from "./voice-fake-mic.mjs";
import { fakeVoice } from "./jarvis-fake-voice.mjs";
import { fakeLive } from "./jarvis-fake-live.mjs";
export default () => group("hey duo", { now: at(24, 13), mine: { subjects, water: { [D(24)]: 4 } }, theirs: {} }, async page => {
  page.setDefaultTimeout(8000); const L = (f, a) => page.evaluate(f, a);
  await fakeGemini(page, () => D(24)); await fakeVoice(page); await fakeLive(page); await withKey(page);
  await L(() => { /* a stand-in for the browser's on-device model */
    window.__w = { installs: 0, live: 0, cloud: 0, state: "downloadable" }; HW_SR.available = async o => o.processLocally ? __w.state : "unavailable"; HW_SR.install = async () => { __w.installs++; __w.state = "available"; return true; };
    HW_SR.prototype.start = function () { __w.live++; __w.r = this; this.onstart && this.onstart(); if (HW.rec === this && !this.processLocally) __w.cloud++; }; HW_SR.prototype.abort = function () { if (__w.r === this) { __w.live--; __w.r = null; } };
    window.__hear = t => __w.r && __w.r.onresult({ resultIndex: 0, results: [[{ transcript: t }]] });
  });
  const on = () => page.waitForFunction(() => __w.live === 1 && HW.rec), listening = () => page.waitForFunction(() => JV && JV.live && JV.st === "listen");
  await page.waitForTimeout(1200); check(await L(() => __w.live === 0), "Off until I switch it on");
  await page.click("#voBtn"); await page.click("#voice .hwbox"); await L(() => voClose()); await on(); check(await L(() => __w.installs === 1 && document.querySelector("#voBtn.hw")), "Switching it on gets the model once, and the mic button shows it's listening");
  const says = t => L(t => !!hwHear(t), t); check(await says("Hey duo") && await says("um hey, dual") && !await says("hey dude") && !await says("hey do you want food") && !await says("the duo app is cool"), "Knows its name, not hey dude or hey do you");
  await L(() => { __hear("so I told him"); __hear("hey dude come here"); }); check(await L(() => !JV), "Other talking does nothing");
  await L(() => { __live.reply = "Yeah?"; __hear("hey duo"); }); check(await L(() => !!JV), "Hey Duo opens it at once"); await listening();
  check(/called? you|to call you/.test(await L(() => __live.texts.at(-1))) && await L(() => __w.live === 0), "It answers, and the wake listener lets go of the mic");
  await L(() => jvClose()); await on(); const n = await L(() => __live.texts.length);
  await L(() => { __hear("hey duo add"); setTimeout(() => __hear("hey duo add two waters"), 300); }); await page.waitForFunction(n => __live.texts.length > n, n); check(await L(() => __live.texts.at(-1)) === "add two waters", "Hey Duo, add two waters goes through in one breath");
  await L(() => jvClose()); await on(); await L(() => lsSet(".jvLive", 0)); await L(() => __hear("okay duo add two waters")); await page.waitForFunction(() => S.water[today()] === 6); check(true, "Works with the basic voice too");
  await L(() => { jvClose(); lsSet(".jvLive", 1); }); await on(); await L(async () => { window.__st = await navigator.mediaDevices.getUserMedia({ audio: true }); }); await page.waitForTimeout(1200); check(await L(() => __w.live === 0), "Steps aside while a voice note or call has the mic");
  await L(() => __st.getTracks().forEach(t => t.stop())); await on(); check(true, "Comes back after");
  await L(() => { const r = __w.r; __w.live--; __w.r = null; r.onend(); }); await on(); check(true, "Starts again when the browser stops it");
  await L(() => rlLock()); check(await L(() => __w.live === 0), "Never listens while locked"); check(await L(() => __w.cloud === 0), "The wake listener never uses a speech service");
});
