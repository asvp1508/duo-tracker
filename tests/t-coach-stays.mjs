/* The coach never switches the page: opening a tab or planning the day gives a button under the reply instead. */
import { openApp, goTab, check } from "./harness.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
const day = () => "2026-01-01";
const on = p => p.evaluate(() => tab + location.hash);
const plan = { type: "plan", blocks: [{ start: "16:00", end: "17:00", text: "Chem reading" }] };
export default async function () {
  let fails = 0;
  try {
    const { page, errors, done } = await openApp({ mine: {}, theirs: {} });
    const fake = await fakeGemini(page, day);
    const say = async acts => {
      fake.reply = () => "Here's what I think.\n```actions\n" + JSON.stringify(acts) + "\n```";
      await page.fill("#coIn", "help me out"); await page.press("#coIn", "Enter"); await page.waitForTimeout(700);
    };
    await goTab(page, "coach"); await page.waitForTimeout(200);
    await page.fill('form[data-form="coKey"] input', "AQ.fake-key-for-tests-123"); await page.click('form[data-form="coKey"] button'); await page.waitForTimeout(400);
    const was = await on(page);
    await say([{ type: "open", tab: "food" }, { type: "water", cups: 2 }]);
    check(await on(page) === was, "still on Coach after the AI asks to open Food");
    check(/you never move the user/.test(fake.bodies.at(-1).b.systemInstruction.parts[0].text), "the AI is told not to move you");
    const log = await page.textContent("#coLog");
    check(/Water: \+2 cups/.test(log) && !/Open Food/.test(log), "the rest of the reply still happens, and it doesn't claim it opened Food");
    await say([plan]);
    check(await on(page) === was, "still on Coach after it plans the day");
    check(await page.evaluate(() => S.dayPlan.blocks.length) === 1 && await page.isVisible('#coLog [data-tab="today"]'), "the plan is saved, with a button to Today");
    await page.click('#coLog [data-tab="food"]'); await page.waitForTimeout(300);
    check(await page.evaluate(() => tab) === "food", "tapping the button goes there");
    await page.evaluate(() => coApply({ acts: [{ type: "open", tab: "gym" }] }, "")); await page.waitForTimeout(200);
    check(await page.evaluate(() => tab) === "gym", "saying \"open gym\" to the mic still opens it");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
