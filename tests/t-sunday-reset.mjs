/* Sunday reset: all five steps, from the invite to the wins on Today, on a laptop and a phone */
import { goTab, check } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";
import { mine, T, next } from "./sunday-seed.mjs";

const walk = (name, viewport) => group("sunday reset " + name, { now: at(27, 11), viewport, mine: mine() }, async page => {
  const ss = n => shot(page, `sun-${name}-${n}`);
  await goTab(page, "today");
  check(/2 old to-dos to clear|3 old to-dos to clear/.test(await page.textContent(".sunban")), "Sunday shows the invite with how much is old");
  check(await page.isVisible(".sunban"), "The invite is on the first page of Today"); await ss("invite");
  await page.click('[data-act="sunOpen"]');
  check(/2h 00m/.test(await T(page)), "Look back shows last week's study"); await ss("1");
  await next(page);
  check(!/Buy pens|Email teacher/.test(await T(page)), "New and upcoming to-dos aren't called old"); await ss("2");
  await page.selectOption('[data-sun="old"][data-id="late"]', D(29));
  check(await page.evaluate(() => find("todos", "late").due) === D(29) && !/library/.test(await T(page)), "Moving one sets its day and takes it off the list");
  await page.click('[data-act="sunLet"][data-id="old"]');
  check(!(await page.evaluate(() => find("todos", "old"))), "Let go removes it");
  await page.click("#undo"); await page.waitForTimeout(80);
  check(/Clean desk/.test(await T(page)), "Undo puts it back in the walkthrough");
  check(await page.evaluate(() => SUNR.n.c) === 1, "Undo takes it off the count too");
  await page.click('[data-act="sunDone"][data-id="old"]');
  await page.selectOption('[data-sun="old"][data-id="idea"]', "keep");
  check(/Nothing old left/.test(await T(page)), "Keeping one with no date clears it from the step too");
  await next(page);
  check(/Limits test/.test(await T(page)) && /min a day to be ready/.test(await T(page)), "What's coming shows the test and its daily study"); await ss("3");
  await page.fill('[data-form="sunEv"] [name=title]', "Essay draft"); await page.fill('[data-form="sunEv"] [name=date]', D(30));
  await page.selectOption('[data-form="sunEv"] [name=type]', "assignment"); await page.click('[data-form="sunEv"] button'); await page.waitForTimeout(80);
  check(/Essay draft/.test(await T(page)), "Something missing can be added there");
  await page.click('#sunr [data-act="sunX"]'); await page.click('[data-act="sunOpen"]');
  check(/Step 3 of 5/.test(await T(page)), "Closing halfway keeps your place");
  await next(page); check(/4 things have no day/.test(await T(page)), "Tests, assignments and to-dos without a day are listed"); await ss("4");
  await page.click('[data-act="sunSpread"]'); await page.waitForTimeout(80);
  const W = await page.evaluate(() => ({ none: S.todos.filter(x => !x.done && !x.due).length, ess: S.todos.find(x => x.text === "Work on Essay draft"), lim: S.todos.find(x => x.ev === "e1"), max: Math.max(...sunDays(sunKey()).map(sunLoad)) }));
  check(!W.none && W.ess.due < D(30) && W.lim.due < D(31) && W.max <= 2, "Spreading puts work before it's due and balances the days");
  await next(page); await page.fill("[data-sunw='0']", "Finish <b>essay</b>"); await page.click('[data-act="sunIdea"]'); await ss("5");
  check(await page.inputValue("[data-sunw='0']") === "Finish <b>essay</b>", "Tapping an idea keeps what was typed");
  await next(page); check(/Your week is set/.test(await T(page)), "Finishing shows the wrap-up");
  check(!(await page.isVisible("#toast")), "No leftover Undo on the last page"); await ss("6");
  await page.click('#sunr [data-act="sunX"]');
  check(!(await page.$(".sunban")) && /Finish <b>essay<\/b>/.test(await page.textContent(".sunwins")), "The invite goes and the wins sit on Today, as plain text");
  await page.click(".sunwins .sw"); check(/1 of 2/.test(await page.textContent(".sunwins")), "Wins tick off"); if (process.env.SHOTS) await (await page.$(".sunwins")).screenshot({ path: process.env.SHOTS + `/card-${name}.png` });
  await goTab(page, "todo"); check(/Sunday reset/.test(await main(page)) && /Last done Sun/.test(await main(page)), "To-do can open it any day");
});

export default async () => await walk("laptop") + await walk("phone", { width: 390, height: 844 });
