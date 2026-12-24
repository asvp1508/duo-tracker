/* Talk to Duo: sentences it understands without the AI, and ones it must leave to the AI */
import { check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
const W = n => [{ type: "water", cups: n }], T = (text, due = "") => [{ type: "todo", text, due }], Z = (bed, wake) => [{ type: "sleep", date: D(24), bed, wake, quality: 3 }];
const YES = [["yo, add water", W(1)], ["Yo add water.", W(1)], ["add water please", W(1)], ["add 3 glasses of water", W(3)], ["I just drank two glasses of water", W(2)], ["another glass of water", W(1)], ["log a couple waters", W(2)],
  ["take off a water", [{ type: "water_set", cups: 3 }]], ["remove the last glass of water", [{ type: "water_set", cups: 3 }]],
  ["slept at 1 and woke up at 8", Z("01:00", "08:00")], ["I slept at 11:30 woke up at 7", Z("23:30", "07:00")], ["went to bed at 12 and got up at 9:15 am", Z("00:00", "09:15")], ["I slept from 10 pm to 6", Z("22:00", "06:00")],
  ["remind me to email Ms. Lee tomorrow", T("Email Ms. Lee", D(25))], ["add laundry to my to-do list", T("Laundry")], ["remind me to call mom on Monday", T("Call mom", D(28))],
  ["start a timer for calculus", [{ type: "timer_start", subject: "calculus" }]], ["start studying", [{ type: "timer_start", category: "Study" }]], ["stop the timer", [{ type: "timer_stop" }]],
  ["open gym", [{ type: "open", tab: "gym" }]], ["add water and remind me to stretch", [...W(1), ...T("Stretch")]], ["remind me to buy milk and add water", [...T("Buy milk"), ...W(1)]]];
const NO = ["add water and I had a dosa", "had watermelon", "don't add water", "I didn't drink water", "add water yesterday", "how much water did I drink", "had two dosas", "start a timer for zebra", "remind me to buy milk and eggs", "remind me to call at 5", "add 50 water", ""];
export default () => group("voice parse", { now: at(24, 13), mine: { subjects, water: { [D(24)]: 4 } }, theirs: {} }, async page => {
  for (const [t, want] of YES) { const got = await page.evaluate(t => voLocal(t, true), t); check(JSON.stringify(got) === JSON.stringify(want), `"${t}" ${JSON.stringify(got)}`); }
  for (const t of NO) check(await page.evaluate(t => voLocal(t, true), t) === null, `"${t}" is left to the AI`);
  check((await page.evaluate(() => voLocal("remind me to buy milk and eggs", false)))[0].text === "Buy milk and eggs", "Without a key a long to-do still saves");
});
