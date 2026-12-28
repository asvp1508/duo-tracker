/* Skills: old skills keep their days, a plan becomes a skill, practice time ticks the day, the note comes back, sizes fit. */
import { goTab, check } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";

const old = { id: "k1", name: "Vocab <b>words</b>", days: { [D(22)]: 1, [D(23)]: 1 } };
const fits = async page => check(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth) <= 0, "Nothing is wider than the screen");
const roomy = async page => check(await page.evaluate(() => [...document.querySelectorAll(".skc")].every(c => c.offsetWidth >= 280 && [...c.querySelectorAll("button,a,b")].every(x => x.getBoundingClientRect().right <= c.getBoundingClientRect().right))), "Every card has room for what's in it");
const today24 = page => page.evaluate(d => S.skills[1].days[d] === 1, D(24));

async function plan(page, name) {
  check(/2\s*days in a row/.test(await page.textContent(".skc")) && /Vocab <b>words<\/b>/.test(await page.textContent(".skc")), "An old skill keeps its streak and its name");
  await fits(page); await roomy(page); await page.click(".skc .skgo [data-act=skill]");
  check(await page.evaluate(d => S.skills[0].days[d] === 1 && streak(S.skills[0]) === 3, D(24)), "Ticking by hand still works");
  await page.click(".skmore"); await fits(page); await shot(page, "skills-add-" + name);
  await page.click('[data-act="skPlan"][data-id="guitar"]');
  check(/Tune the guitar yourself/.test(await main(page)) && (await page.$$(".skplan .chk")).length === 9, "A ready plan opens with its nine steps");
  await fits(page); await shot(page, "skills-page-" + name);
  await page.click(".skplan .chk >> nth=0");
  check(/1 of 9 steps/.test(await main(page)), "A step can be ticked off");
}
async function practice(page, name) {
  await page.click(".skpg [data-act=skGo]"); await page.waitForSelector("#focus");
  check(/Guitar/.test(await page.textContent("#focus .fsub")), "Practice opens the full-screen timer with the skill's name");
  await page.evaluate(() => { S.timer.start -= 12 * 6e4; }); await page.click('#focusCtl [data-act="focusPause"]');
  check(!(await today24(page)) && !(await page.$("#skSheet")), "12 of 20 minutes isn't a day yet, and a pause asks nothing");
  await page.click('#focusCtl [data-act="focusPause"]'); await page.evaluate(() => { S.timer.start -= 9 * 6e4; });
  await page.click('#focusCtl [data-act="focusStop"]'); await page.waitForSelector("#skSheet");
  check(await today24(page), "21 minutes ticks the day by itself"); await shot(page, "skills-sheet-" + name);
  await page.fill('#skSheet [name="note"]', "A to D changes"); await page.fill('#skSheet [name="next"]', "Clean E chord");
  await page.check('#skSheet [name="did"]'); await page.click("#skSheet .go");
  const m = await main(page);
  check(/2 of 9 steps/.test(m) && /A to D changes/.test(m) && /You left off atClean E chord/.test(m) && /21m/.test(m), "The note, the next start, the step and the time are on the page");
}
async function edits(page, name) {
  await page.fill('[data-form="skTime"] [name="min"]', "25"); await page.fill('[data-form="skTime"] [name="date"]', D(23)); await page.click('[data-form="skTime"] .go');
  check(await page.evaluate(() => streak(S.skills[1])) === 2, "Time added for yesterday counts for yesterday");
  await page.fill('[data-form="skLink"] [name="u"]', "javascript:alert(1)"); await page.click('[data-form="skLink"] button');
  check(await page.evaluate(() => S.skills[1].links.every(l => /^https?:/.test(l.u))), "Only web links are saved");
  await page.click(".skpg [data-act=skEdit]"); await page.fill('[data-form="skEdit"] [name="min"]', "30"); await page.click('[data-form="skEdit"] .go');
  check(await page.evaluate(() => S.skills[1].min) === 30, "Minutes a day can be changed");
  await shot(page, "skills-full-" + name); await page.click(".skback"); await shot(page, "skills-list-" + name); await fits(page); await roomy(page);
  check(/Clean E chord/.test(await main(page)), "The card says where to start next");
  await page.evaluate(() => skGoTo("k1")); await page.click('[data-act="skFill"][data-id="k1:lang"]');
  check(await page.evaluate(d => S.skills[0].steps.length === 9 && /^Vocab/.test(S.skills[0].name) && S.skills[0].days[d] === 1, D(22)), "An old skill can take a ready plan and keeps its name and days");
  await page.click(".skpg [data-act=skEdit]"); await page.click('[data-act="delSkill"]');
  check(await page.evaluate(() => S.skills.length) === 1, "Delete takes one off");
  await page.click("#undo"); check(await page.evaluate(() => S.skills.length) === 2, "Undo brings it back");
}

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("skills " + name, { now: at(24, 13), viewport, mine: { skills: [old], look: "clean" } }, async page => {
      await goTab(page, "skills");
      for (const part of [plan, practice, edits]) await part(page, name);
    });
  return fails;
}
