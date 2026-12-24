/* Ask Duo: questions about yourself, answered from your own logs */
import { goTab, check } from "./harness.mjs";
import { at, group, shot, main } from "./dec-days.mjs";
import { mine } from "./ask-seed.mjs";
import { QS, CANT } from "./ask-questions.mjs";

export default async function () {
  let fails = 0;
  const now = at(24, 13);
  fails += await group("ask answers", { now, mine, theirs: {} }, async page => {
    const got = await page.evaluate(L => L.map(q => askRun(q)), QS.map(q => q[0]));
    QS.forEach(([q, big, read], i) => check(got[i] && got[i].big === big && (!read || got[i].read.includes(read)) && !got[i].left.length, q + " → " + (got[i] && got[i].big)));
    const no = await page.evaluate(L => L.map(q => (askRun(q) || {}).cant), CANT);
    check(no.every(Boolean), "Questions the logs can't settle are never guessed at");
    check((await page.evaluate(() => askRun("how much did I study for physics"))).left.join() === "physics", "A word it didn't get is pointed out");
    check((await page.evaluate(() => askRun("english essay draft"))) === null, "Normal searches aren't treated as questions");
    const same = await page.evaluate(() => { const b = JSON.stringify(S); askRun("how much did I spend this month"); return b === JSON.stringify(S); });
    check(same, "Asking never changes your data");
  });
  fails += await group("ask on screen", { now, viewport: { width: 390, height: 844 }, mine, theirs: {} }, async page => {
    await goTab(page, "today"); await page.click(".phtabs button:has-text(\"More\")"); check(await page.isVisible(".askrow .askopen"), "Today has the Ask Duo row, under More on a phone"); await shot(page, "ask-today-phone");
    await page.click(".askrow [data-ask]"); check(await page.isVisible("#askOut .askbig"), "Tapping an example answers it");
    await page.fill("#srchIn", "how much did I study in the last 14 days?"); await page.waitForFunction(() => /last 14 days/.test(document.querySelector("#askOut").textContent));
    check(await page.locator(".askbars i").count() === 14, "A stretch of days gets a bar each"); await shot(page, "ask-phone");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Nothing runs off the side");
    await page.fill("#srchIn", "Email"); await page.waitForTimeout(200);
    check(await page.isVisible(".sres") && !(await page.isVisible(".askcard")), "Search still works as before");
    await page.fill("#srchIn", "why am I so tired?"); await page.waitForSelector("[data-ask-coach]"); await page.click("[data-ask-coach]");
    check(await page.evaluate(() => tab === "coach" && ui.coDraft === "why am I so tired?") && !(await page.$("#srch")), "The Coach gets the question when the logs can't answer");
  });
  fails += await group("ask on laptop", { now, mine, theirs: {} }, async page => {
    await goTab(page, "today"); await shot(page, "ask-today-laptop"); await page.keyboard.press("/"); await shot(page, "ask-empty-laptop");
    await page.fill("#srchIn", "When did I last sleep 8 hours?"); await page.waitForSelector(".askbig"); await shot(page, "ask-laptop");
    await page.click('[data-ask-tab="sleep"]'); check(/Recent nights/.test(await main(page)), "The answer opens the tab it came from");
  });
  return fails;
}
