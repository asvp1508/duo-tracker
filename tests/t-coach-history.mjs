/* Coach knows the app map and your full history; your reflections only go to Gemini after you switch that on. */
import { openApp, goTab, check } from "./harness.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
const day = (n = 0) => { const d = new Date(Date.now() - 3 * 36e5); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
export default async function () {
  let fails = 0;
  try {
    const old = day(-200), mine = { subjects: [{ id: "s1", name: "Chemistry", color: "#f00" }], todos: [],
      sleep: [{ id: "z0", date: old, bed: "22:15", wake: "06:40", q: 5 }, { id: "z1", date: day(0), bed: "00:30", wake: "07:00", q: 3 }] };
    const extra = { ["people/uMe/private/r-" + day(-3)]: { date: day(-3), mood: "2", went: "PRIVATE-REFLECTION-TEXT", change: "", text: "", updated: Date.now() } };
    const { page, errors, done } = await openApp({ mine, extra });
    const fake = await fakeGemini(page, day);
    await goTab(page, "coach"); await page.waitForTimeout(200);
    await page.fill('form[data-form="coKey"] input', "AQ.fake-key-for-tests-123"); await page.click('form[data-form="coKey"] button'); await page.waitForTimeout(400);
    check(await page.$('[data-act="coRefl"][data-id="1"]'), "coach asks before reading reflections");
    await page.fill("#coIn", "hi"); await page.press("#coIn", "Enter"); await page.waitForTimeout(500);
    let sys = fake.bodies[fake.bodies.length - 1].b.systemInstruction.parts[0].text;
    check(/APP MAP/.test(sys) && /Test prep/.test(sys), "the app map is sent");
    check(sys.includes(old + "|") && sys.includes("22:15-06:40"), "history reaches back to day one (200 days ago)");
    check(!/PRIVATE-REFLECTION-TEXT/.test(sys), "reflections are NOT sent before you allow it");
    await page.click('[data-act="coRefl"][data-id="1"]'); await page.waitForTimeout(200);
    await page.fill("#coIn", "how have I been"); await page.press("#coIn", "Enter"); await page.waitForTimeout(500);
    sys = fake.bodies[fake.bodies.length - 1].b.systemInstruction.parts[0].text;
    check(/PRIVATE-REFLECTION-TEXT/.test(sys), "after switching on, your reflections are sent");
    await page.waitForTimeout(1000);
    check(await page.evaluate(() => (window.__store.get("people/uMe/private/ai") || {}).refl === true), "the choice is saved privately in your account");
    check(!(await page.$('.coreflask')), "the ask card goes away");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
