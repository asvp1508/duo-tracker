/* Talk to Duo (Dec 24): the mic button, saving at once with Undo, the AI for bigger sentences (the mic itself: t-voice-mic.mjs) */
import { check } from "./harness.mjs";
import { at, D, subjects, shot, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, say, withKey, box } from "./voice-fake-mic.mjs";
const reply = (t, acts) => t + (acts ? "\n```actions\n" + JSON.stringify(acts) + "\n```" : "");
const mine = { subjects, water: { [D(24)]: 4 }, food: [{ id: "f1", date: D(23), name: "Dosa", kcal: 210, p: 5, c: 0, f: 0 }] };
export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("voice " + name, { now: at(24, 13), mine, theirs: {}, viewport }, async page => {
      const water = () => page.evaluate(() => S.water[today()]), done = () => page.waitForSelector(".vodid");  page.setDefaultTimeout(8000);
      const fake = await fakeGemini(page, () => D(24)); await fakeMic(page); await shot(page, "voice-" + name + "-button");
      await page.click("#voBtn"); await page.waitForFunction(() => VO.on); await shot(page, "voice-" + name + "-listening");
      await say(page, "yo add water"); await done();
      check(await water() === 5 && /That's 5 of 8 glasses today/.test(await box(page)), "Saying add water adds a glass, no key needed"); await shot(page, "voice-" + name + "-water");
      check(!fake.bodies.length, "Nothing was sent anywhere");
      await page.click('[data-act="voUndo"]'); check(await water() === 4, "Undo takes it back");
      await page.fill("#voIn", "had two dosas"); await page.press("#voIn", "Enter"); await page.waitForSelector('[data-act="voKey"]');
      check(/Without your Google key/.test(await box(page)) && !fake.bodies.length, "Without a key it says what it can do");
      await withKey(page);
      fake.reply = () => reply("Logged two dosas and your night.", [{ type: "food", name: "Dosa", kcal: 420, protein: 10 }, { type: "sleep", bed: "01:00", wake: "08:00", date: D(24) }, { type: "chat", text: "had dosa", to: "Dhiya" }]);
      await page.click('[data-act="voMic"]'); await say(page, "slept at 1 up at 8 had two dosas and tell Dhiya"); await done();
      const S1 = await page.evaluate(() => [S.food.at(-1).kcal, S.sleep.length]); check(S1[0] === 420 && S1[1] === 1, "One sentence logs food and sleep");
      const sys = fake.bodies.at(-1).b.systemInstruction.parts[0].text; check(/"name":"Dosa","kcal":210/.test(sys) && !/reflections"/.test(sys), "The AI gets my own dosa numbers, not my reflections");
      const sent = () => page.evaluate(() => JSON.stringify(window.__store.get("people/uMe/parts/chat") || {}).includes("had dosa"));
      check(!await sent() && await page.$('[data-act="voSend"]'), "A text to the duo waits for Send"); await shot(page, "voice-" + name + "-multi");
      await page.click('[data-act="voUndo"]'); check(await page.evaluate(() => S.food.length === 1 && !S.sleep.length), "One Undo takes all of it back");
      fake.reply = () => reply("How heavy, and how many reps?"); await page.fill("#voIn", "did bench"); await page.press("#voIn", "Enter"); await page.waitForSelector(".vosay >> text=How heavy");
      fake.reply = () => reply("Logged it.", [{ type: "set", exercise: "Bench Press", weight: 60, reps: 8, sets: 3 }]); await page.click('[data-act="voMic"]'); await say(page, "60 for 8 three sets"); await done();
      check(fake.bodies.at(-1).b.contents.length === 3 && await page.evaluate(() => S.sets.length) === 3, "It can ask back and remembers the question");
      fake.mode = "429"; await page.fill("#voIn", "ate a samosa"); await page.press("#voIn", "Enter"); await page.waitForSelector(".vosay >> text=free limit"); check(true, "Free limit is explained"); fake.mode = "ok";
      await page.keyboard.press("Escape"); check(!await page.$("#voice"), "Escape closes it");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
    });
  return fails;
}
