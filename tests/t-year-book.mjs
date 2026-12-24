/* The year in one line: the book, on a laptop and a phone, finishing it, and the PDF (Dec 24) */
import { goTab, check, ME } from "./harness.mjs";
import { subjects, group } from "./dec-days.mjs";
const shot = (page, n) => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) : null;

const SAY = ["First snow of the year.", "Studied until the library closed, then got fries on the way home.", "Quiet day.",
  "Finally hit 185 on bench. Chasing that number since October, and it went up easier than the warmup.", "Mom laughed so hard at dinner she had to leave the table."];
/* most days of 2027 up to a date, plus two lines from before January */
const year = last => { const out = { "2026-12-30": { x: "Bought a notebook I will never use.", t: 1 }, "2026-12-31": { x: "Fireworks from the roof.", t: 1 } };
  for (let d = new Date(2027, 0, 1), i = 0; ; d.setDate(d.getDate() + 1), i++) { const k = `2027-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; if (k > last) return out; if (i % 7 !== 3) out[k] = { x: SAY[i % 5], t: 1 }; } };
const opts = (now, last, viewport) => ({ now, viewport, mine: { subjects, nick: "Arjun" }, theirs: {}, extra: { [`people/${ME.uid}/private/yl-2027`]: year(last) } });
const settle = page => page.waitForFunction(() => YB && YB.sides && !YB.done);
const over = page => page.evaluate(() => [...document.querySelectorAll("#yearbook .yb-pg:not(.yb-lining)")].filter(p => p.scrollHeight > p.clientHeight + 1).length);

async function readAll(page) {
  let bad = 0, seen = "";
  for (let k = 0; k <= await page.evaluate(() => YB.max); k++) { await page.evaluate(k => { YB.k = k; ybStill(); }, k); bad += await over(page); seen += await page.textContent("#yearbook .yb-book"); }
  return { bad, n: (seen.match(/Quiet day\./g) || []).length };
}

export default async function () {
  let fails = 0;
  fails += await group("last night", opts(new Date(2027, 11, 31, 21).getTime(), "2027-12-30"), async page => {
    check(/last line of 2027/.test(await page.textContent(".ylnow")), "December 31 asks for the last line");
    await page.fill(".ylnow textarea", "What a year."); await page.click(".ylnow .go"); await settle(page); await page.waitForTimeout(500);
    check(await page.$("#yearbook .shut"), "The finished book opens by itself, cover first"); await shot(page, "yb-cover");
    await page.click('[data-yb="1"]'); await page.waitForTimeout(450); await shot(page, "yb-turning"); await settle(page);
    await page.keyboard.press("ArrowRight"); await settle(page); await page.waitForTimeout(100); await shot(page, "yb-spread");
    check(/Before it began/.test(await page.textContent(".yb-book")), "Lines from before January come first");
    await page.selectOption(".yb-bar select", { label: "August" }); await settle(page); await shot(page, "yb-august");
    check(/August/.test(await page.textContent(".yb-book")), "The list jumps to a month");
    const want = await page.evaluate(() => ylLines(2027).filter(l => l.x === "Quiet day.").length), got = await readAll(page);
    check(!got.bad && got.n === want, `Every line is printed once and no page overflows (${got.n} of ${want}, ${got.bad} over)`); await shot(page, "yb-end");
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click("[data-ybpdf]")]);
    check(dl.suggestedFilename() === "my-2027-in-one-line.pdf", "Saves as a PDF"); if (process.env.SHOTS) await dl.saveAs(process.env.SHOTS + "/book.pdf");
    await page.keyboard.press("Escape"); check(!(await page.$("#yearbook")) && !(await page.evaluate(() => document.querySelector(".app").inert)), "Escape closes it");
  });
  fails += await group("phone", opts(new Date(2027, 7, 20, 14).getTime(), "2027-08-19", { width: 390, height: 844 }), async page => {
    await goTab(page, "reflect"); await page.click('.phtabs button:has-text("One line")'); await shot(page, "yl-phone");
    await page.click(".yl-book"); await settle(page); await shot(page, "yb-phone-cover");
    for (let i = 0; i < 4; i++) { await page.click('[data-yb="1"]'); } await settle(page); await page.waitForTimeout(100); await shot(page, "yb-phone");
    check(await page.evaluate(() => YB.k) === 4, "Quick taps each turn a page");
    const got = await readAll(page); check(!got.bad, "No page overflows on a phone"); check(/Still being written/.test(await page.textContent(".yb-book")), "An unfinished book says so");
    await page.evaluate(() => { rlLock(); }); check(!(await page.$("#yearbook")), "Locking the app closes the book");
  });
  return fails;
}
