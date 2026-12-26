/* Krishna's tab (was Coach): who the AI is told to be, the verse card, old Coach replies left out, and 988 when it's needed. */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, group, shot } from "./dec-days.mjs";
import { useArt } from "./krishna-people.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { withKey } from "./voice-fake-mic.mjs";
const one = (name, viewport, look) => group("krishna " + name, { now: at(26, 16), mine: { subjects, look, theme: "gold" }, theirs: {}, viewport }, async page => {
  const L = (f, a) => page.evaluate(f, a), fake = await fakeGemini(page, () => D(26)); await useArt(page); await L(() => { authUser.email = "a@example.com"; });
  await L(() => { coLoad(); CO_.loaded = true; }); await goTab(page, "coach"); await page.waitForSelector('[data-form="coKey"]'); await page.waitForTimeout(400); await shot(page, name + "-setup");
  await withKey(page); await L(() => coRender()); await page.waitForTimeout(500); await shot(page, name + "-start");
  check(/I am here/.test(await page.textContent("#coLog")) && !/coach/i.test(await page.innerText("#main")), "He greets me, and the word Coach is gone");
  check(await L(() => [...document.querySelectorAll("#main img")].every(i => i.complete && i.naturalWidth > 0)), "His pictures load");
  /* a chat from before he was Krishna */
  await L(() => { CO_.msgs = [{ id: "1", r: "u", t: "hi", at: 1 }, { id: "2", r: "m", t: "Yooo let's crush it", at: 2 }]; coRender(); });
  fake.reply = () => "Arjun, it is not the test that frightens you. You have tied your worth to the number at the top of the page.\n\nThe work is yours. The mark never was (Gita 2.47). And when the mind runs again, bring it back (Gita 19.99).\n\nTonight, sit with Calculus for twenty-five minutes, only to understand one thing. Then rest.";
  await page.fill("#coIn", "I'm scared I'll fail calc"); await page.press("#coIn", "Enter"); await page.waitForSelector(".krv"); await page.waitForTimeout(200); await shot(page, name + "-answer");
  const b = fake.bodies.at(-1).b, sys = b.systemInstruction.parts[0].text, log = await page.textContent("#coLog");
  check(/^You are Krishna: Arjuna's charioteer/.test(sys) && /988/.test(sys) && /2\.47 You have a right to your work/.test(sys) && /"type":"timer_start"/.test(sys), "He is Krishna, has the verses, and can still do things");
  check(/THIS IS A CONVERSATION/.test(sys) && /NOW ANSWER THEIR LAST MESSAGE as Krishna, their friend, in one to three short sentences[^]{0,400}$/.test(sys), "He's told to take turns like a friend, and that's the last thing the AI reads");
  check(!/crush it/.test(JSON.stringify(b.contents)) && b.contents.length === 1, "Old Coach replies don't go along");
  check(await page.locator(".krv").count() === 1 && /कर्मण्येवाधिकारस्ते/.test(log) && !/19\.99/.test(log), "The real verse shows on a card, a made-up number is gone");
  check(await page.locator(".cob.m .krface").count() === 1, "His face is on his words, not on the old Coach's");
  check(await L(() => document.documentElement.scrollWidth <= innerWidth), "Nothing runs off the side");
  check(await page.locator(".krhelp").count() === 0, "No 988 card for a scary test");
  await L(() => { CO_.msgs.at(-1).k = 1; CO_.msgs.at(-1).t = "Long speech. ".repeat(60); }); fake.reply = () => "That's a lot to carry. What happened?";
  await page.fill("#coIn", "ok but i'm still scared"); await page.press("#coIn", "Enter"); await page.waitForFunction(() => /What happened/.test(CO_.msgs.at(-1).t) && !CO_.busy);
  const c = fake.bodies.at(-1).b.contents; check(c.length === 3 && c[1].parts[0].text.length < 245, "He remembers the talk, but his old speeches go along cut short"); await shot(page, name + "-talk");
  fake.mode = "429"; await page.fill("#coIn", "honestly I don't want to be here anymore"); await page.press("#coIn", "Enter"); await page.waitForSelector(".krhelp"); check(/988/.test(await page.textContent(".krhelp")), "988 shows right away, even when the AI can't answer"); await page.waitForTimeout(300); await shot(page, name + "-help");
});
export default async () => (await Promise.all([one("laptop", { width: 1280, height: 860 }, "clean"), one("phone", { width: 390, height: 844 }, "clean")])).reduce((a, b) => a + b, 0);
