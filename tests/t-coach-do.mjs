/* The coach can do things: own changes happen at once (one Undo), messages to the duo wait for Send. */
import { openApp, goTab, check } from "./harness.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
const day = (n = 0) => { const d = new Date(Date.now() - 3 * 36e5); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const mine = { subjects: [{ id: "s1", name: "Chemistry", color: "#f00" }], todos: [{ id: "t1abcdef", text: "Old chem worksheet", due: day(1), done: false }],
  food: [{ id: "f1abcdef", date: day(0), name: "Mystery snack", kcal: 900, p: 0 }], studyGoal: 120, theme: "ocean" };
const acts = [{ type: "todo_done", id: "t1abcdef" }, { type: "delete", list: "food", id: "f1abcdef" }, { type: "settings", studyGoalMin: 90 }, { type: "theme", name: "Forest" },
  { type: "timer_start", subject: "chem" }, { type: "chat", text: "done studying!!", to: "Dhiya" }, { type: "delete", list: "food", id: "nope" }];
const S_ = p => p.evaluate(() => JSON.parse(localStorage.getItem("duoTracker.v1.uMe")));
export default async function () {
  let fails = 0;
  try {
    const { page, errors, done } = await openApp({ mine, theirs: {} });
    const fake = await fakeGemini(page, day);
    fake.reply = () => "Done, all sorted. Tap Send and I'll text her.\n```actions\n" + JSON.stringify(acts) + "\n```";
    await goTab(page, "coach"); await page.waitForTimeout(200);
    await page.fill('form[data-form="coKey"] input', "AQ.fake-key-for-tests-123"); await page.click('form[data-form="coKey"] button'); await page.waitForTimeout(400);
    await page.fill("#coIn", "finish my worksheet, delete that snack, goal 90, forest theme, start chem, tell dhiya I'm done"); await page.press("#coIn", "Enter"); await page.waitForTimeout(700);
    check(/APP:.*timer_start/s.test(fake.bodies.at(-1).b.systemInstruction.parts[0].text) && /t1abcdef/.test(fake.bodies.at(-1).b.systemInstruction.parts[0].text), "coach gets the action list and item ids");
    let X = await S_(page);
    check(X.todos[0].done === true && !X.food.length, "to-do ticked and food deleted right away");
    check(X.studyGoal === 90 && X.theme === "forest", "settings and theme changed");
    check(X.timer && X.timer.cat === "Study" && X.timer.subjectId === "s1", "study timer started for Chemistry");
    const log = await page.textContent("#coLog");
    check(/✓ Done/.test(log) && /Send this\?/.test(log) && /Text Dhiya: done studying/.test(log), "reply shows what was done and asks before texting");
    check(!/done studying/.test(JSON.stringify(await page.evaluate(() => window.__store.get("people/uMe/parts/chat") || {}))), "nothing sent to the duo before Send");
    await page.click('[data-act="coAdd"]'); await page.waitForTimeout(500);
    check(/done studying/.test(JSON.stringify(await page.evaluate(() => window.__store.get("people/uMe/parts/chat") || {}))), "Send texts the duo");
    check(/✓ Sent/.test(await page.textContent("#coLog")), "card shows Sent");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
