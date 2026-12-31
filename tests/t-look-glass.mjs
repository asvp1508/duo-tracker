/* The Glass look (Dec 31): on by default, every tab has it, Today's rows still work from the stage, and the old look and theme come back. */
import { openApp, goTab, check } from "./harness.mjs";
import { mine, theirs, seen } from "./clean-seed.mjs";

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };
  for (const viewport of [{ width: 375, height: 740 }, { width: 1280, height: 800 }]) {
    const { page, errors, done } = await openApp({ mine: { ...mine, look: "full", theme: "forest", lw: undefined }, theirs, viewport });
    const fx = () => page.evaluate(() => document.documentElement.dataset.fx || "");
    await run("tabs", async () => {
      const bad = [];
      for (const t of await page.evaluate(() => TABS.map(t => t[0]))) { await goTab(page, t);
        const r = await page.evaluate(() => { const w = innerWidth + 1, s = document.getElementById("lwStage"), m = document.querySelector("#main>*"), h = document.querySelector("#lwStage .lw-cap");
          return { wide: [...document.querySelectorAll("#main>*,#lwStage *")].some(e => e.getBoundingClientRect().right > w), fx: document.documentElement.dataset.fx, word: s.hidden || !!LWG.text, under: s.hidden || !h || m.getBoundingClientRect().top >= h.getBoundingClientRect().bottom }; });
        if (r.wide || r.fx !== "glass" || !r.word || !r.under) bad.push(t + JSON.stringify(r)); }
      check(!bad.length, "Every tab has the look, fits, and starts under its big word " + bad);
    });
    await run("today", async () => {
      await goTab(page, "today"); const was = await page.evaluate(() => +LWG.text);
      await page.click('#lwStage [data-act="todo"]');
      check(await page.evaluate(() => S.todos.filter(t => t.done).length) === 1 && await page.evaluate(() => +LWG.text) === was - 1, "Ticking a row works and the big number drops by one");
      await page.click('#lwStage [data-act="water"]'); check(await page.evaluate(() => S.water[today()]) === 1, "So does water");
      await page.evaluate(() => scrollTo(0, 900)); await page.waitForTimeout(150);
      check(await page.$eval("#lwStage", e => +e.style.opacity < .1 && e.classList.contains("gone")), "It fades out as the cards come up");
    });
    await run("back", async () => {
      await page.evaluate(() => scrollTo(0, 9999)); await page.click('.lw-back [data-act="lwOff"]');
      check(await fx() === "" && await page.evaluate(() => S.look === "full" && S.theme === "forest" && !lookClean()), "One tap brings back the layout and theme from before");
      check(!await seen(page, "#lwStage") && await page.$eval("#main", e => getComputedStyle(e).marginTop) === "0px", "With nothing left behind");
      await goTab(page, "settings"); await page.evaluate(() => document.querySelector(".lw-tile").click()); check(await fx() === "glass", "Settings puts it on again");
      await page.evaluate(() => ACT.theme("night")); check(await fx() === "" && await page.evaluate(() => S.theme) === "night", "Picking a theme switches it off");
    });
    await run("errors", async () => check(!errors.length, "no script errors " + errors.join("\n")));
    await done();
  }
  return fails;
}
