/* Small things that were wrong in everyday use (Dec 25 test pass): long decimals in food totals, 24-hour times, recent sessions
   out of order, an empty to-do doing nothing, and phone boxes too narrow to read. */
import { group, at, D, subjects, main } from "./dec-days.mjs";
import { goTab, check } from "./harness.mjs";

const study = (id, d, min) => ({ id, cat: "Study", subjectId: "s1", start: at(d, 16), end: at(d, 16, min) });
const mine = {
  subjects, food: [{ id: "f1", date: D(23), name: "Bar", kcal: 100.1, p: 10.1, c: 0.1, f: 1 }, { id: "f2", date: D(23), name: "Milk", kcal: 100.2, p: 20.2, c: 0.2, f: 1 }],
  sleep: [{ id: "z", date: D(23), bed: "23:30", wake: "07:05", q: 4 }], events: [{ id: "e", title: "Chem quiz", date: D(23), time: "14:30", type: "test", subjectId: "s1" }],
  time: [study("a", 22, 50), study("b", 23, 20), ...[12, 13, 14, 15, 16, 17, 18, 19].map((d, i) => study("old" + i, d, 30))],
  goals: [{ id: "g", title: "Read twelve books this year", cur: 5, target: 12, unit: "books" }], budget: 200, college: { year: "12", schools: [], essays: [], recs: [], tests: [], aid: [], acts: [], plan: [], tl: {} }, money: [{ id: "m", date: D(20), amt: 62.5, cat: "food" }],
};
const now = at(23, 17);

export default async function () {
  let fails = await group("laptop", { mine, now }, async page => {
    await goTab(page, "food");
    const food = await main(page);
    check(/Protein 30\.3g/.test(food) && /200\.3 \/ 2400 kcal/.test(food.replace(/\s+/g, " ")) && !/\d\.\d{4}/.test(food), "Food totals have no long decimals");
    await goTab(page, "sleep");
    check(/11:30 PM to 7:05 AM/.test(await main(page)), "Nights are written with AM and PM");
    await goTab(page, "calendar");
    check(/2:30 PM/.test(await main(page)), "So are calendar times");
    await goTab(page, "study");
    const recent = (await main(page)).split("Recent sessions")[1];
    check(recent.indexOf("Dec 23") >= 0 && recent.indexOf("Dec 23") < recent.indexOf("Dec 22") && recent.indexOf("Dec 22") < recent.indexOf("Dec 19"), "Recent sessions go newest first, even when an old one was added later");
    await goTab(page, "todo");
    await page.click('[data-form="todo"] .go');
    check(/Type what needs doing/.test(await page.textContent("#toastMsg")), "Adding an empty to-do says what's missing");
  });
  fails += await group("phone", { mine, now, viewport: { width: 390, height: 844 } }, async page => {
    const wide = (sel, min) => page.$eval(sel, (e, m) => e.getBoundingClientRect().width >= m, min);
    await goTab(page, "goals"); await page.click('[data-act="golNew"]'); await page.click('text="Read 12 books"');
    check(await wide('[data-form="goal"] [name="due"]', 300), "Goal deadline box is wide enough to read");
    await goTab(page, "money");
    check(await page.$$eval(".mtop b", L => L.every(b => b.scrollWidth <= b.clientWidth + 1)), "Money amounts fit their boxes");
    await goTab(page, "college");
    check(await page.$eval('[data-form="colAct"] [name="name"]', e => getComputedStyle(e).flexBasis === "100%"), "Activity name gets its own line");
    await goTab(page, "todo");
    const p = page.locator("#main .card>h2+p.mute").first(), h = async () => (await p.boundingBox()).height, was = await h();
    await p.click();
    check(await h() > was, "Tapping a cut-off explanation shows the rest");
  });
  return fails;
}
