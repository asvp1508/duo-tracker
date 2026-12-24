/* Plan my day by voice (Dec 24): say it, get your hours laid out on Today, tick them off, change it */
import { check } from "./harness.mjs";
import { at, D, subjects, shot, main, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { fakeMic, say, withKey } from "./voice-fake-mic.mjs";
const plan = (t, blocks) => () => t + "\n```actions\n" + JSON.stringify([{ type: "plan", blocks }]) + "\n```";
const b = (start, end, text, x) => ({ start, end, text, ...x });
const mine = { subjects, todos: [{ id: "t1", text: "Do laundry", due: D(24), done: false }], events: [{ id: "e1", title: "Dentist", date: D(24), time: "18:00", type: "other", done: false }] };
const first = [b("15:50", "16:50", "Calculus practice", { subject: "Calculus" }), b("16:50", "17:00", "Break", { break: true }), b("17:00", "17:30", "Laundry", { todo: "t1" }), b("17:10", "17:40", "Overlaps"), b("18:00", "18:45", "Dentist"), b("25:00", "26:00", "Nonsense"), b("23:30", "00:30", "Read <b>")];
export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("day plan " + name, { now: at(24, 16), mine, theirs: {}, viewport }, async page => {
      const blocks = () => page.evaluate(() => S.dayPlan && S.dayPlan.blocks.map(x => [x.text, x.done]));
      const fake = await fakeGemini(page, () => D(24)); await fakeMic(page); await withKey(page); page.setDefaultTimeout(8000);
      check(/Plan my day/.test(await main(page)), "Today offers to plan the day");
      await page.click("#voBtn"); await say(page, "plan my day"); await page.waitForFunction(() => VO && VO.plan && VO.on); check(true, "Saying plan my day asks what's on it"); await shot(page, "plan-" + name + "-ask");
      fake.reply = plan("Your day is set.", first);
      await say(page, "calc for an hour", "calc for an hour then laundry", "and read before bed"); check(await page.evaluate(() => VO.st) === "listen", "Keeps listening through pauses");
      await page.click('[data-act="voMic"]'); await page.waitForSelector(".vodid");
      const q = fake.bodies.at(-1).b; check(q.contents[0].parts[0].text.endsWith("calc for an hour then laundry and read before bed"), "Repeats from the phone's mic are cleaned up");
      check(/"title":"Dentist","date":"2026-12-24","time":"18:00"/.test(q.systemInstruction.parts[0].text), "It knows what's already on the calendar");
      check(JSON.stringify((await blocks()).map(x => x[0])) === JSON.stringify(["Calculus practice", "Break", "Laundry", "Dentist", "Read <b>"]), "Hours are in order, with overlaps and nonsense left out");
      await page.click('[data-act="voClose"]'); const t = await main(page);
      check(/0 of 4 done/.test(t) && /3:50 PM to 4:50 PM · now, 50m left/.test(t) && /11:30 PM to 12:30 AM/.test(t), "Today shows the plan and what's now"); await shot(page, "plan-" + name);
      await page.click('.dpcard li:nth-child(3) .chk'); check(await page.evaluate(() => S.todos[0].done && S.todos[0].doneOn === today()) && /1 of 4 done/.test(await main(page)), "Ticking a block ticks its to-do");
      fake.reply = plan("Moved it.", [first[2], b("20:00", "21:00", "Calculus practice", { subject: "Calculus" })]);
      await page.click('[data-act="dpTalk"]'); await say(page, "move calc to 8"); await page.click('[data-act="voMic"]'); await page.waitForSelector(".vodid");
      check(/"dayPlan":\[\{"start":"15:50"/.test(fake.bodies.at(-1).b.systemInstruction.parts[0].text), "Changing it starts from the plan you have");
      check(JSON.stringify(await blocks()) === JSON.stringify([["Laundry", true], ["Calculus practice", false]]), "What's done stays done");
      await page.click('[data-act="voUndo"]'); check((await blocks()).length === 5, "Undo brings the old plan back"); await page.click('[data-act="voClose"]');
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      await page.click('[data-act="dpClear"]'); check(/Plan my day/.test(await main(page)) && !await page.$(".dpcard"), "Clearing it brings the offer back");
    });
  return fails;
}
