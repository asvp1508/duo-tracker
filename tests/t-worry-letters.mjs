/* Worry box and letters to future me: locked words stay hidden, private from the duo, saved, asked about on the day */
import { goTab, check, ME, unlock } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";
const note = x => ({ [`people/${ME.uid}/private/pv-${x.id}`]: { json: JSON.stringify(x), updated: x.updated } });
const old = { at: at(10, 20), updated: at(10, 20) };
const seeded = { ...note({ id: "worrydue1", k: "worry", text: "I'll fail physics", on: D(20), out: "", ...old }), ...note({ id: "worrywait", k: "worry", text: "secret waiting worry", on: "2027-01-05", out: "", ...old }),
  ...note({ id: "letterdue", k: "letter", text: "Hey, did you sleep?", name: "Christmas Eve", on: D(24), read: 0, ...old }), ...note({ id: "letterwait", k: "letter", text: "graduation secret", name: "Graduation day", on: "2028-06-10", read: 0, ...old }) };
const priv = page => page.evaluate(() => [...window.__store].filter(([k]) => /private\/pv-/.test(k)).map(([, v]) => JSON.parse(v.json)));
const settle = page => page.waitForTimeout(250);

async function saved(page) {
  await goTab(page, "today"); const td = await main(page);
  check(/letter from past you is ready/.test(td) && /worry is ready to check/.test(td) && !/physics|did you sleep/.test(td), "Today says something is waiting, not what it says");
  await page.click('[data-act="pvGo"]'); await settle(page); let t = await main(page); await shot(page, "due");
  check(/fail physics/.test(t) && !/secret waiting worry|graduation secret|did you sleep/.test(t), "Only the due worry shows its words");
  await page.click('[data-act="wbOut"][data-o="no"]'); await page.click('[data-act="flOpen"]'); await settle(page); t = await main(page); await shot(page, "after");
  check(/1 of 1 worry never happened/.test(t) && /did you sleep/.test(t), "Answering counts it, and the ready letter opens");
  await goTab(page, "today"); check(!(await page.$(".pvtoday")), "Today goes quiet once both are done");
}
async function writing(page) {
  await goTab(page, "reflect");
  await page.fill('[data-form="worry"] textarea', "SAT score"); await page.evaluate(() => render());
  check(await page.inputValue('[data-form="worry"] textarea') === "SAT score", "A redraw keeps half-written words");
  await page.click('[data-form="worry"] .pvdates button:nth-child(2)'); await page.click('[data-form="worry"] .go'); await settle(page);
  check(!/SAT score/.test(await main(page)) && (await page.inputValue('[data-form="worry"] textarea')) === "", "Locking hides the worry and clears the box");
  await page.click('[data-act="flNew"]'); await page.fill('[data-form="letter"] textarea', "Dear me <b>hi</b>");
  await page.click('[data-pvn="Graduation day"]'); await shot(page, "letter"); await page.click('[data-form="letter"] .go'); await settle(page);
  const L = await priv(page), w = L.find(x => x.k === "worry"), l = L.find(x => x.k === "letter");
  check(w.on === D(27) && w.text === "SAT score" && l.on === "2028-06-10" && l.name === "Graduation day", "Both saved to the private folder with the right days");
  const pub = await page.evaluate(() => JSON.stringify(S) + JSON.stringify([...window.__store].filter(([k]) => !/private/.test(k))));
  check(!/SAT score|Dear me/.test(pub), "Nothing gets into the data your duo can read");
  await page.click('[data-act="flFix"]'); await settle(page);
  check(await page.inputValue('[data-form="letter"] textarea') === "Dear me <b>hi</b>" && !(await priv(page)).some(x => x.k === "letter"), "A fresh letter can be taken back to edit");
  await page.reload(); await unlock(page); await goTab(page, "reflect"); await settle(page);
  check(await page.inputValue('[data-form="letter"] textarea') === "Dear me <b>hi</b>", "An unsealed letter survives a reload");
  await page.click('[data-act="wbEarly"]'); check(/SAT score/.test(await main(page)), "The worry came back, and can be opened early");
  page.once("dialog", d => d.accept()); await page.evaluate(() => ACT.wipe()); await settle(page);
  check(!(await priv(page)).length && !(await page.inputValue('[data-form="worry"] textarea')), "Erase everything clears them too");
}
export default async function () {
  const now = at(24, 18), mine = { subjects, college: { year: "11" } };
  return await group("coming due", { now, mine, theirs: {}, extra: seeded }, saved)
    + await group("writing", { now, mine, theirs: {}, viewport: { width: 1280, height: 860 } }, writing);
}
