/* Push setup card: asks for the Web Push key, then offers Turn on. (Real push can't run without Firebase.) */
import { openApp, goTab, check } from "./harness.mjs";
export default async function () {
  let fails = 0;
  try {
    const { page, errors, done } = await openApp({ mine: {} });
    await goTab(page, "settings"); await page.waitForTimeout(200);
    check(/Notifications when the app is closed/.test(await page.textContent("#main")), "Settings has the push card");
    await page.click("text=Paste the Web Push key here");
    await page.fill('form[data-form="vapid"] input', "B" + "x".repeat(86)); await page.click('form[data-form="vapid"] button'); await page.waitForTimeout(200);
    check(await page.$('[data-act="pushOnB"]'), "After the key is saved, Turn on appears");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
