/* Home Screen shortcut links */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5;
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("home screen shortcut link", async () => {
    const { page, errors, done, port } = await openApp({ mine: {} });
    await page.goto(`http://127.0.0.1:${port}/index.html?do=water#today`);
    await page.waitForSelector("#rlGate input, #tabs [data-tab]");
    if (await page.$("#rlGate")) { await page.fill('#rlGate input[type=password]', "1234"); await page.keyboard.press("Enter"); }
    await page.waitForTimeout(1500);
    check(Object.values((await state(page)).water).some(n => n === 1), "?do=water logs a glass once the app opens");
    check(!/do=/.test(await page.evaluate(() => location.search)), "and the link is cleaned up so a reload doesn't log again");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
