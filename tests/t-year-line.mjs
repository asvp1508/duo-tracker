/* The year in one line: writing, saving, privacy and when Today asks (Dec 24) */
import { goTab, check, ME, BUD } from "./harness.mjs";
import { at, subjects, main, shot, group } from "./dec-days.mjs";

/* the line is switched off in the day guide here, so Today asks for it in its own card */
const mine = { subjects, dg: { set: { line: 0 } } }, path = `people/${ME.uid}/private/yl-2027`;
const doc = page => page.evaluate(p => window.__store.get(p) || {}, path);
const day = (y, m, d, h) => new Date(y, m - 1, d, h, 5).getTime();
const line = (x, t = 1) => ({ x, t });

export default async function () {
  let fails = 0;
  fails += await group("first line", { now: at(24, 14), mine, theirs: {} }, async page => {
    check(/become your 2027 book/.test(await main(page)), "Today introduces it before the first line");
    await page.fill(".ylnow textarea", "Snow all\nmorning <3"); await page.click(".ylnow .go"); await page.waitForTimeout(300);
    check((await doc(page))["2026-12-24"]?.x === "Snow all morning <3", "Saved to your private folder, on one line");
    check(!(await page.$(".ylnow")), "Today stops asking once it's in");
    check(!(await page.evaluate(() => JSON.stringify(S))).includes("Snow all"), "Nothing gets into the data your duo can read");
    await goTab(page, "reflect"); await shot(page, "yl-reflect");
    check(/starts January 1/.test(await main(page)), "Reflect says the book starts January 1");
    await page.fill(".ylcard textarea", "half typed"); await page.click('[data-act="rfMood"][data-id="4"]');
    check(await page.inputValue(".ylcard textarea") === "half typed", "Typed words survive a redraw");
    await page.press(".ylcard textarea", "Enter"); await page.waitForTimeout(200);
    check((await doc(page))["2026-12-24"].x === "half typed", "Enter saves, and a new line replaces the old one");
    page.once("dialog", d => d.accept()); await page.click('[data-act="ylDel"]'); await page.waitForTimeout(200);
    check((await doc(page))["2026-12-24"].x === "" && !(await page.inputValue(".ylcard textarea")), "Remove clears it everywhere");
  });
  fails += await group("two devices", { now: day(2027, 3, 5, 20), mine, theirs: {}, extra: { [path]: { "2027-03-03": line("from my phone"), "2027-03-04": line("also mine") } } }, async page => {
    check(/Today in one line/.test(await page.textContent(".ylnow")), "Evening: Today asks for tonight's line"); await shot(page, "yl-today");
    await page.evaluate(p => db.doc(p).set({ "2027-03-02": { x: "sent later", t: 5 } }, { merge: true }), path);
    await page.fill(".ylnow textarea", "tonight"); await page.click(".ylnow .go"); await page.waitForTimeout(300);
    const d = await doc(page);
    check(d["2027-03-03"].x === "from my phone" && d["2027-03-02"].x === "sent later" && d["2027-03-05"].x === "tonight", "Days written on another device stay");
    check(await page.evaluate(() => ylLines(2027).length) === 4, "They all show up here");
    const b = await page.evaluate(() => { const b = ylBackup(); ylWipe(); const gone = ylLines(2027).length; ylMerge(b); return [gone, ylLines(2027).length]; });
    check(b[0] === 0 && b[1] === 4, "Erase everything clears them, a backup brings them back");
  });
  fails += await group("missed night", { now: day(2027, 3, 5, 9), mine, theirs: {}, extra: { [path]: { "2027-03-03": line("hi") } } }, async page => {
    check(/Yesterday in one line/.test(await main(page)), "Morning: Today offers last night's");
    await page.click('[data-act="ylNo"]'); check(!(await page.$(".ylnow")), "And can be skipped");
  });
  fails += await group("someone else's", { now: day(2027, 3, 5, 14), mine, theirs: {}, extra: { [`people/${BUD.uid}/private/yl-2027`]: { "2027-03-03": line("their secret") } } }, async page => {
    await goTab(page, "reflect"); check(!(await page.content()).includes("their secret"), "Your duo's lines never load");
  });
  return fails;
}
