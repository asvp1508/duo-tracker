/* The clean layout on a phone: 5 buttons at the bottom, tabs under the header, nothing too wide, mic and camera always there. */
import { openApp, goTab, check } from "./harness.mjs";
import { mine, theirs, cards, seen } from "./clean-seed.mjs";

export default async function () {
  let fails = 0;
  const { page, errors, done } = await openApp({ mine, theirs, viewport: { width: 360, height: 740 } });
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("fits", async () => {
    const bad = [];
    for (const t of await page.evaluate(() => TABS.map(t => t[0]))) { await goTab(page, t);
      const r = await page.evaluate(() => ({ w: Math.max(...[...document.querySelectorAll("#main>*,#main .card,.top>*,.ly-folds")].map(e => e.getBoundingClientRect().right)), any: [...document.querySelectorAll("#main .card,.ly-folds")].some(c => c.getClientRects().length), nav: document.querySelectorAll("#tabs .pm").length, btn: ["voBtn", "camBtn"].every(i => document.getElementById(i).getClientRects().length) }));
      if (r.w > 361 || !r.any || r.nav !== 5 || !r.btn) bad.push(t + JSON.stringify(r)); }
    check(!bad.length, "Every tab fits, has something on it, and has the mic and camera " + bad);
  });
  await run("today", async () => {
    await goTab(page, "today");
    check(await cards(page) <= 4 && await seen(page, ".ly-day") && !await seen(page, ".q-main"), "Today shows its cards, without a study pick");
    await page.click('#subs [data-tab="todo"]'); check(await page.evaluate(() => tab) === "todo", "The tabs under the header work");
  });
  await run("camera", async () => {
    await page.click("#camBtn"); check(await page.$$eval("#lyCam [data-c]", L => L.length) === 4, "The camera button offers 4 things");
    await page.click('#lyCam [data-c="3"]'); check(await seen(page, "#copytext"), "Words on a page opens the reader");
    await page.evaluate(() => ctClose());
  });
  await run("mic", async () => {
    await page.click("#voBtn"); check(await seen(page, '#voice [data-act="lyAsk"]'), "The mic box also has Ask about me");
    await page.click('[data-act="lyAsk"]'); check(await seen(page, "#srch"), "Which opens Ask Duo"); await page.click("#srch [data-x]");
  });
  await run("typing", async () => {
    await goTab(page, "food"); await page.click('.ly-fold>button:has-text("reminders")');
    const q = '.ly-body input[type="time"]'; await page.focus(q); await page.evaluate(() => render());
    check(await seen(page, q), "A redraw keeps an open row open");
  });
  await run("errors", async () => check(!errors.length, "no script errors " + errors.join("\n")));
  await done(); return fails;
}
