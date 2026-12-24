/* Desk mode at night and with the app passcode */
import { check } from "./harness.mjs";
import { at, shot, group } from "./dec-days.mjs";
import { base, phone, txt } from "./desk-seed.mjs";

export default async function () {
  let fails = 0;
  fails += await group("desk mode and the passcode", { now: at(24, 23, 30), mine: base, viewport: phone }, async page => {
    await page.evaluate(() => openDesk()); await page.evaluate(() => { DK.touch = 0; deskTick(); }); await page.waitForTimeout(1500);
    check(await page.evaluate(() => document.getElementById("desk").classList.contains("night")), "Dims late at night"); await shot(page, "desk-night");
    await page.evaluate(() => rlLock()); check(await page.$("#desk") && !(await page.$("#rlGate")), "The clock stays up when the app locks itself");
    await page.click("#desk .dkglass"); check(/5 of 8/.test(await txt(page, ".dkglass")), "Water still works");
    await page.click("#desk .dkck"); check(await page.$("#rlGate") && !(await page.evaluate(() => S.todos[0].done)), "Anything else asks for the passcode");
    await page.fill("#rlGate input", "1234"); await page.keyboard.press("Enter"); await page.waitForSelector("#desk"); check(true, "and then comes back to the desk");
    await page.evaluate(() => { rlHid = Date.now(); rlLock(); }); check(!(await page.$("#desk")) && await page.$("#rlGate"), "Locked while the phone was away: straight to the passcode");
  });
  return fails;
}
