/* The clean layout (Dec 25): 5 places, a short Today, rows that open, features you can switch off, and the way back. */
import { openApp, goTab, check } from "./harness.mjs";
import { mine, theirs, cards, seen } from "./clean-seed.mjs";

export default async function () {
  let fails = 0;
  const { page, errors, done } = await openApp({ mine, theirs });
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };
  const text = q => page.$eval(q, e => e.innerText);

  await run("places", async () => {
    check((await page.$$eval(".ly-place", L => L.map(b => b.innerText.trim()).join())) === "Today,Study,Body,Us,Me", "The menu is 5 places");
    const lost = await page.evaluate(() => { const all = new Set(LY_PLACES.flatMap(p => lyTabs(p[0]))); return TABS.map(t => t[0]).filter(k => !all.has(k)); });
    check(!lost.length, "Every tab is inside one of them " + lost);
    await page.click('.ly-place:has-text("Body")'); await page.click('.ly-sub [data-tab="gym"]'); await page.click('.ly-place:has-text("Us")');
    check(await page.evaluate(() => tab) === "chat", "Us opens on Chat");
    await page.click('.ly-place:has-text("Body")'); check(await page.evaluate(() => tab) === "gym", "A place opens the tab you last used there");
  });
  await run("today", async () => {
    await goTab(page, "today");
    check(await cards(page) <= 4 && !await seen(page, ".q-main"), "Today has 4 cards at most, and no study pick: " + await cards(page));
    check(/Lab write-up[\s\S]*English essay/.test(await text(".ly-day")), "Your day puts what's due first");
    check(/Dhiya/.test(await text(".ly-duo")), "Your duo is on Today");
    await page.click('.ly-day [data-act="todo"]'); check(await page.evaluate(() => S.todos.filter(t => t.done).length) === 1, "Ticking a to-do works there");
    await page.click('[data-act="lyAll"]'); check(/Calculus test · test in 3 days, \d+% ready/.test(await text(".ly-day")), "The next test is in the list"); check(/Guitar/.test(await text(".ly-day")) && /2 more|1 more/.test(await text(".ly-day")), "Show all shows the rest");
    if (await page.$('[data-act="lyMore"]')) { const n = await page.$$eval(".ly-notes>.card,.ly-notes>.nbig,.ly-notes>.alert", L => L.length); await page.click('[data-act="lyMore"]'); check(n === 1, "One reminder at a time, the rest a tap away"); }
  });
  await run("folds", async () => {
    await goTab(page, "food");
    check(await page.evaluate(() => ![...document.querySelectorAll("#main h2")].find(h => h.textContent === "Check-ins").getClientRects().length), "Extras are folded away");
    await page.click('.ly-fold>button:has-text("reminders")'); await page.evaluate(() => render());
    check(await page.evaluate(() => !![...document.querySelectorAll("#main h2")].find(h => h.textContent === "Check-ins").getClientRects().length), "A row opens in place and stays open after a redraw");
    await goTab(page, "calendar"); await page.evaluate(() => [...document.querySelectorAll("#main h2")].find(h => /Google Calendar/.test(h.textContent)).scrollIntoView());
    check(await seen(page, ".ly-fold.on"), "Jumping to a folded card opens its row");
  });
  await run("switch off", async () => {
    await goTab(page, "me"); await page.click('[data-act="featEdit"]');
    await page.uncheck('#featSheet [name="closet"]'); await page.uncheck('#featSheet [name="barcode"]'); await page.click("#featSheet .go");
    await goTab(page, "food");
    check(!await seen(page, '.ly-sub [data-tab="closet"]') && !await seen(page, '[data-act="bcScan"]'), "A switched-off tab and feature are gone");
    await page.click("#camBtn"); check(!/barcode/.test(await text("#lyCam")), "Also from the camera menu"); await page.click("#lyCam [data-x]");
    check(await page.evaluate(() => S.food.length) === 1, "Nothing logged was deleted");
  });
  await run("way back", async () => {
    await goTab(page, "me"); await page.click('[data-id="Theme"]'); check(await seen(page, ".ly-fold.on .tiles"), "Theme and look opens the themes");
    await page.evaluate(() => ACT.look("full")); await goTab(page, "today");
    check(await seen(page, ".q-badges") && await seen(page, '#tabs [data-tab="gym"]') && !await seen(page, "#camBtn"), "Quest brings every tab and card back");
    check(await page.evaluate(() => voBtn.parentElement === document.body), "The mic goes back to its corner");
    await page.evaluate(() => ACT.look("clean")); check(await cards(page) <= 5, "And clean again");
  });
  await run("hello", async () => {
    await page.evaluate(() => { delete S.look; }); await goTab(page, "today");
    check(/cleaner layout/.test(await page.textContent(".ly-notes")) && await cards(page) <= 5, "Someone who never picked a layout is told what changed");
    await page.click('.lyhello [data-id="clean"]'); check(!await seen(page, ".lyhello"), "Once");
  });
  await run("errors", async () => check(!errors.length, "no script errors " + errors.join("\n")));
  await done(); return fails;
}
