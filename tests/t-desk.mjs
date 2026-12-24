/* Desk mode (Dec 24): the propped-up clock with next task, timer and water */
import { check, goTab } from "./harness.mjs";
import { at, shot, group } from "./dec-days.mjs";
import { base, phone, txt } from "./desk-seed.mjs";

export default async function () {
  let fails = 0;
  fails += await group("desk mode", { now: at(24, 16, 8), mine: base, viewport: phone }, async page => {
    await goTab(page, "study"); await page.click("#deskBtn"); await page.waitForTimeout(900);
    check(/4:08/.test(await txt(page, ".dktime")) && /December 24/.test(await txt(page, ".dkdate")), "Shows the time and date");
    check(/related rates/.test(await txt(page, ".dknext")) && /due tomorrow/.test(await txt(page, ".dknext")), "Shows the soonest to-do");
    check(/1h 20m/.test(await txt(page, ".dktimer")) && /4 of 8/.test(await txt(page, ".dkglass")), "Shows today's study time and water");
    check(await page.evaluate(() => !document.getElementById("main").innerHTML), "Nothing else is drawn underneath");
    await shot(page, "desk-land");
    await page.click("#desk .dkglass"); check(/5 of 8/.test(await txt(page, ".dkglass")), "Tapping the glass logs one");
    await page.click('#desk [data-act="deskStart"]'); await page.waitForTimeout(200);
    check(await page.evaluate(() => S.timer.subjectId === "s1" && S.sess.todo === "t1" && !document.getElementById("focus")), "Start runs the timer on that to-do and stays on the desk");
    await page.evaluate(() => { S.timer.start -= 20 * 6e4; deskTick(); }); await page.waitForTimeout(1200);
    check(/^20:0/.test(await txt(page, ".dktimer b")) && /Working on/.test(await txt(page, ".dknext")), "The timer counts on the desk"); await shot(page, "desk-timer");
    await page.click('#desk [data-act="focusPause"]'); check(/Paused/.test(await txt(page, ".dktimer")), "Pause works");
    await page.click("#desk .dkck"); await page.waitForTimeout(100);
    check(await page.evaluate(() => S.todos[0].done && S.todos[0].doneOn === today()) && /Unit 4 test/.test(await txt(page, ".dknext")), "Ticking it off moves on to the next thing");
    const writes = await page.evaluate(async () => { let n = 0; const f = save; save = () => { n++; f(); }; for (let i = 0; i < 50; i++) deskTick(); save = f; return n; });
    check(writes === 0, "Sitting there saves nothing");
    await page.click('#desk [data-act="deskExit"]'); await page.waitForTimeout(200);
    check(!(await page.$("#desk")) && /study first/.test(await page.textContent("#main")), "Leaving puts the tab back");
    await page.setViewportSize({ width: 390, height: 844 }); await page.evaluate(() => { ACT.focusPause(); openFocus(); });
    check(!(await page.isVisible("#deskBtn")), "With a timer running, a phone's header gives the timer the room");
    await page.click('#focus [data-act="desk"]'); check(await page.$("#desk") && !(await page.$("#focus")), "and the focus screen has the Desk button"); await page.evaluate(() => closeDesk());
  });
  return fails;
}
