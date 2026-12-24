/* Promises (Dec 24): spotting them in what you text, and the "Hold me to it?" bar in chat */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, shot, group } from "./dec-days.mjs";
const P = page => page.evaluate(() => S.promises || []);

/* Dec 24, 2026 is a Thursday */
const SPOT = [
  ["I'll do it tomorrow", "do it", 25], ["ok im gonna finish the essay tmrw lol", "finish the essay", 25], ["Tomorrow I’ll clean my room", "clean my room", 25],
  ["i promise i'll call amma", "call amma", 25], ["I promise I won't be on my phone tonight", "not be on my phone", 24], ["ill start calc by monday bc im tired today", "start calc", 28],
  ["hey! I will submit the UT app this weekend.", "submit the UT app", 27], ["i'll do the dishes later", "do the dishes", 24], ["imma study bio next tuesday", "study bio", 29],
];
const SKIP = ["I'll see you tomorrow", "im ill today", "I'll be busy tonight", "maybe i'll go tomorrow", "will you do it tomorrow?", "I'm going to school tomorrow", "I'll do it", "she said she'll do it tomorrow", "you're gonna fail tomorrow", "i did it today", "i'll have a test friday", "i promise"];

export default async function () {
  let fails = 0;
  fails += await group("chat", { now: at(24, 13), mine: { subjects }, theirs: { nick: "Radha" } }, async page => {
    const got = await page.evaluate(L => L.map(x => prSpot(x)), SPOT.map(x => x[0]));
    SPOT.forEach(([m, t, d], i) => check(got[i] && got[i].text === t && got[i].due === D(d), `"${m}" is a promise (${JSON.stringify(got[i])})`));
    const no = await page.evaluate(L => L.filter(x => prSpot(x)), SKIP);
    check(!no.length, "Plans, maybes and questions aren't " + no.join(" | "));
    await goTab(page, "chat");
    const send = async t => { await page.fill("#chatIn", t); await page.press("#chatIn", "Enter"); await page.waitForTimeout(200); };
    await send("see you tomorrow"); check(!(await page.$(".prbar")), "A normal message asks nothing");
    await send("I'll finish the essay tomorrow"); await shot(page, "chat");
    check(await page.inputValue(".prbar [name=text]") === "finish the essay" && !(await P(page)).length, "A promise asks first, and nothing is saved yet");
    await page.click(".prbar .go"); await page.waitForTimeout(200);
    const L = await P(page); check(L.length === 1 && L[0].due === D(25) && !(await page.$(".prbar")), "Hold me to it saves it for tomorrow");
    await send("I'll finish the essay tomorrow"); check(!(await page.$(".prbar")), "It doesn't ask twice for the same thing");
    await send("i'll run tonight"); await page.click(".prbar .prx"); await page.waitForTimeout(100);
    check(!(await page.$(".prbar")) && (await P(page)).length === 1, "✕ drops it");
    await goTab(page, "todo"); await page.click('[data-act="prOff"]'); await goTab(page, "chat"); await send("i'll run tonight");
    check(!(await page.$(".prbar")), "Asking can be turned off");
  });
  return fails;
}
