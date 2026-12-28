/* Dharma is put away for now (Dec 28, DHARMA_ON in js/core/setup.js): nothing shows it in any layout, and everyone's saved data stays. */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";

const kq = { wk: { [D(21)]: { act: "Be on time", area: "phone" } }, wt: { [D(21)]: "truth" }, n: { [D(22)]: { s: 4, g: "Calm", line: "Held it." }, [D(23)]: { s: 3, g: "Calm" } },
  call: { [D(24)]: { k: "study", v: 60, at: 1 } }, calls: [{ id: "c1", to: "uMe", q: "Still on it?", at: at(24, 20) }], pause: { start: at(24, 18) } };
const mine = { subjects, kq, skills: [{ id: "k1", name: "Code", days: {} }] };
const TABS = ["today", "todo", "calendar", "study", "time", "food", "sleep", "duo", "chat", "goals", "skills", "stats", "reflect", "settings", "coach"];
const GONE = /dharma|chariot|pulled the reins|call your shot|held it/i;

/* the whole page as text, without the app's code; the Sun chariot wheel theme has nothing to do with it */
const words = page => page.evaluate(() => { const b = document.body.cloneNode(true); b.querySelectorAll("script,style").forEach(e => e.remove()); return b.textContent.replace(/Sun chariot wheel/g, ""); });

const look = name => group("dharma away, " + name, { now: at(24, 20, 30), mine: { ...mine, look: name }, theirs: { ...mine, nick: "Dhiya" } }, async page => {
  const shown = [];
  for (const t of name === "clean" ? [...TABS, "me"] : TABS) { await goTab(page, t); const m = (await words(page)).match(GONE); if (m) shown.push(t + ": " + m[0]); }
  check(!shown.length, "No tab, menu or pop-up mentions it " + shown.join(", "));
  await goTab(page, "today"); await page.evaluate(() => { location.hash = "dharma"; }); await page.waitForTimeout(200);
  check(await page.evaluate(() => tab) === "today", "An old link to it stays on Today");
  const ctx = await page.evaluate(() => JSON.stringify(coContext()) + CO_APP + JSON.stringify(CO_CHIPS));
  check(!/dharma/i.test(ctx), "Krishna isn't told about it");
  check(await page.evaluate(() => coLabel({ type: "open", tab: "dharma" })) == null, "And can't open it");
  if (name === "clean") { await goTab(page, "coach"); check(await page.$("#main .gita"), "The verse of the day moved to Krishna's tab"); }
  await goTab(page, "stats"); await page.evaluate(() => rpOpen("all")); check(!GONE.test(await page.textContent("#rpSheet")), "PDF reports don't offer it"); await page.click("#rpSheet [data-x]");
  await page.evaluate(() => { S.dg = { set: { night: 0 } }; dgSheet(); }); check(!GONE.test(await page.textContent("#dgSheet")), "Nor does the day guide");
  await page.click("#dgSheet .go"); check(await page.evaluate(() => S.dg.set.night) === 0, "Which keeps the choices made for its steps");
  await page.evaluate(() => change(() => { S.unit = "lb"; })); await page.waitForTimeout(400);
  check(JSON.stringify(await page.evaluate(() => S.kq)) === JSON.stringify(kq), "Everything saved in it is still there, untouched");
});

export default async () => await look("clean") + await look("full") + await look("classic");
