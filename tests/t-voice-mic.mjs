/* Talk to Duo: a blocked mic, a recording when the browser can't turn speech into text, and never listening while locked */
import { check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, withKey } from "./voice-fake-mic.mjs";
export default () => group("voice mic", { now: at(24, 13), mine: { subjects, water: { [D(24)]: 4 } }, theirs: {} }, async page => {
  const water = () => page.evaluate(() => S.water[today()]), done = () => page.waitForSelector(".vodid");
  const fake = await fakeGemini(page, () => D(24)); await fakeMic(page); await withKey(page); page.setDefaultTimeout(8000);
  await page.evaluate(() => { window.__srFail = "not-allowed"; voOpen(); }); await page.waitForSelector(".vosay >> text=mic is blocked"); check(true, "A blocked mic says so");
  await page.evaluate(() => { voClose(); window.__srFail = "service-not-allowed"; }); fake.reply = () => "HEARD: add two waters\nAdded two.\n```actions\n[{\"type\":\"water\",\"cups\":2}]\n```";
  await page.click("#voBtn"); await page.waitForFunction(() => VO && VO.st === "rec" && VO.on); await page.waitForTimeout(900); await page.evaluate(() => VO.mic && VO.mic.stop()); await done();
  const wav = fake.bodies.at(-1).b.contents.at(-1).parts[1].inlineData;
  check(wav.mimeType === "audio/wav" && Buffer.from(wav.data, "base64").toString("latin1", 0, 4) === "RIFF" && wav.data.length > 5000 && await water() === 6, "No speech recognition: it records and the AI listens");
  await page.evaluate(() => { voClose(); window.__srFail = ""; voNoSR = false; lsSet(".voAuto", 1); voOpen(); }); await page.waitForFunction(() => VO.on);
  await page.evaluate(() => rlLock()); check(!await page.$("#voice") && await page.evaluate(() => !window.__sr.live), "Locking the app turns the mic off");
});
