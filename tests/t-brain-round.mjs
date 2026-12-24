/* 30-second brain check: a real round, what gets saved, and the comparison with sleep (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";
import { run, sleep, brain, pic, play } from "./brain-seed.mjs";

export default async function () {
  let fails = 0;
  fails += await group("round", { now: at(24, 9), mine: { subjects, sleep, brain }, theirs: { brain: [run(24, 281, "t")] } }, async page => {
    await goTab(page, "today"); check(/You slept 5h\. See how sharp/.test(await main(page)), "Today offers it once last night is logged");
    await page.click('.brctoday [data-act="brcOpen"]'); await page.waitForTimeout(400); await pic(page, "intro");
    await page.click("#bc .go"); await page.waitForTimeout(500); await page.keyboard.press("Space");
    check(await page.evaluate(() => brcG.early === 1), "Tapping before the sun is out counts as too early");
    await page.keyboard.press("c"); check(await page.evaluate(() => tab === "today" && !!brcG), "App shortcuts are off during a round");
    await pic(page, "waiting"); await page.waitForFunction(() => brcG.lit, null, { polling: "raf" }); await pic(page, "sun");
    await play(page, 22e3, 330); await page.waitForTimeout(700); await pic(page, "result");
    const b = await page.evaluate(() => S.brain.at(-1));
    check(b.d === D(24) && b.k === "m" && b.ms > 300 && b.ms < 480 && b.n >= 5 && b.e === 1, "The round is saved with its real times " + JSON.stringify(b));
    const t = await page.textContent("#bc"); check(/Slower than your usual by \d+%/.test(t) && /You slept 5h last night, and it shows/.test(t), "The result compares with your usual and your sleep");
    await page.click('#bc .brcpan [data-bc="close"]'); check(!/See how sharp/.test(await main(page)), "Today stops asking after the first check");
    await goTab(page, "sleep"); const s = await main(page); await shot(page, "sleep-laptop");
    check(/slower after nights under 7h/.test(s) && /Dhiya got 281 ms today on a touch screen/.test(s), "Sleep tab shows what short nights cost, and your duo's score");
    check(await page.locator(".brcfig .hit").count() === 9, "One dot per day");
  });
  return fails;
}
