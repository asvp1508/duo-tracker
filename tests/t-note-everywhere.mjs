/* The "note waiting" bar is the topmost thing on every tab and over every full-screen page (Dec 31) */
import { goTab, check, ME } from "./harness.mjs";
import { at, group } from "./dec-days.mjs";
import { mine } from "./clean-seed.mjs";
import { her } from "./must-log-her.mjs";
const care = [{ id: "m", to: ME.uid, text: "secret words", gentle: false, at: at(31, 0, 15), mo: "2026-12-31" }];
/* [name, how to open it, what has to be there] */
const FULL = [["the study timer", () => { startTimer("Study", "s0"); openFocus(); }, "#focus"], ["desk mode", () => openDesk(), "#desk"], ["Talk with Duo", () => jvOpen(), "#jarvis"], ["Sunday reset", () => sunOpen(), "#sunr"],
  ["week wrapped", () => wrapOpen("lwk"), "#wrap"], ["day in sand", () => sandOpen(), "#sand"], ["the galaxy", () => galaxyOpen(), "#galaxy"], ["a notebook", () => openBook("s0"), "#bookov"]];
/* nothing visible starts above it, a tap on it lands on it, and it doesn't cover the page's own buttons */
const first = (page, over) => page.evaluate(over => {
  const b = document.querySelector("#cnBar button"), r = b.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  if (!b.contains(hit)) return "covered by " + (hit?.id || hit?.className); if (r.top > 14 || r.top < 0) return "at " + r.top;
  if (document.documentElement.scrollWidth > innerWidth) return "too wide";
  const bad = [...document.querySelectorAll(over ? over + " button" : ".app>div button,.app h1")].find(e => { const q = e.getBoundingClientRect(); return !e.closest("#cnBar") && q.width && q.height && q.top < r.bottom - 1 && q.bottom > 0 && q.right > r.left && (over || scrollY === 0) && getComputedStyle(e).visibility !== "hidden" && getComputedStyle(e).pointerEvents !== "none"; });
  return bad ? "overlaps " + bad.outerHTML.slice(0, 80) : "";
}, over || "");

export default async function () {
  let fails = 0;
  for (const look of ["clean", "full"]) for (const [name, viewport] of [["phone", { width: 390, height: 844 }], ["laptop", { width: 1280, height: 860 }]])
    fails += await group(`note bar ${look} ${name}`, { now: at(31, 11), mine: { ...mine, look }, theirs: { care }, viewport }, async page => {
      const pic = n => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/all-${look}-${name}-${n}.png` }) : null, bad = [];
      const see = async (n, over) => { const w = await first(page, over); if (w) bad.push(n + ": " + w); await pic(n.replace(/\W/g, "")); };
      await her(page); await page.evaluate(() => { mlFree = () => false; mlShut(); });
      const tabs = await page.evaluate(() => TABS.map(t => t[0]));
      for (const t of tabs) { await goTab(page, t); await page.evaluate(() => scrollTo(0, 0)); await see(t); await page.evaluate(() => scrollTo(0, 700)); const w = await first(page); if (w && !/overlaps/.test(w)) bad.push(t + " scrolled: " + w); }
      check(!bad.length, `On top of all ${tabs.length} tabs, scrolled too ${bad.join("; ")}`);
      await goTab(page, "chat"); await page.focus("#chatIn"); await page.evaluate(() => { document.body.classList.add("ph-kb"); }); await see("typing");
      check(!bad.length, "And with the keyboard up in chat " + bad.join("; ")); await page.evaluate(() => { document.activeElement.blur(); document.body.classList.remove("ph-kb"); });
      for (const [n, open, sel] of FULL) { await goTab(page, "study"); await page.evaluate(open); await page.waitForSelector(sel); await page.waitForTimeout(250); await see(n, sel);
        await page.evaluate(() => cnLeave());
        if (await page.$(sel)) bad.push(n + " didn't close"); }
      check(!bad.length, "On top of every full-screen page, without covering its buttons " + bad.join("; "));
      await page.evaluate(() => openFocus()); await page.click("#cnBar button"); await page.waitForTimeout(300);
      check(!await page.$("#focus") && await page.evaluate(() => tab === "today" && !!S.timer) && await page.isVisible('.care-x:text("secret words")'), "Open from the study timer goes to the note, the timer keeps going");
      check(await page.evaluate(() => !document.body.classList.contains("cn-over") && getComputedStyle(document.documentElement).getPropertyValue("--cnh").trim() === "0px"), "And nothing is left behind");
    });
  return fails;
}
