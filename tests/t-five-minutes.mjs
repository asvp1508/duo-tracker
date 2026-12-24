/* Just 5 minutes button (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, D, subjects, main, shot, group } from "./dec-days.mjs";
const events = [{ id: "e1", type: "test", title: "Unit 4 test", subjectId: "s1", date: D(26), time: "" }];
const todos = [{ id: "t1", text: "English essay draft", due: D(25), done: false }, { id: "t2", text: "Clean my room", done: false }, { id: "t3", text: "Old thing", due: D(1), done: false }];
const back = (page, min) => page.evaluate(m => { S.timer.start -= m * 6e4; }, min);
const go = async page => { await page.click('[data-act="j5Go"]'); await page.waitForSelector("#focusJ5"); };
const txt = (page, s) => page.textContent(s);

export default async function () {
  let fails = 0;
  const base = { now: at(24, 18, 20), mine: { subjects, events, todos } };

  fails += await group("5 minutes, then keep going", base, async page => {
    await goTab(page, "today"); await shot(page, "today");
    check(/one bad sentence/.test(await txt(page, ".j5card")), "Picks the most pressing thing and a tiny step for it");
    await page.click('[data-act="j5Other"]');
    check(/Unit 4 test/.test(await txt(page, ".j5card")), "Something else moves to the next one");
    await go(page);
    /* the clock redraws once a second, so wait for it to move instead of reading it at a fixed moment */
    const ran = await page.waitForFunction(() => /^4:5\d$/.test(document.querySelector("#focusTime").textContent), null, { timeout: 5000 }).then(() => true, () => false);
    await shot(page, "focus");
    check(ran, "One tap starts a 5 minute countdown");
    const one = await txt(page, ".j5now"); await page.click('[data-act="j5Next"]');
    check(one !== await txt(page, ".j5now"), "Another step swaps the step");
    check(await page.evaluate(() => S.sess.ev === "e1" && S.timer.subjectId === "s1"), "The time counts for that test");
    await page.click('[data-act="focusPause"]'); await page.click('[data-act="focusPause"]');
    check(await page.evaluate(() => !!j5On() && S.timer.method === "five"), "Pause and resume keep it a 5 minute start");
    await back(page, 5); await page.waitForSelector('#focusJ5 [data-act="j5Keep"]'); await shot(page, "up");
    check(!await page.isVisible("#focusCtl"), "At zero it asks: keep going or stop here");
    await page.click('#focusJ5 [data-act="j5Keep"]');
    check(await page.evaluate(() => !!S.timer && !j5On()) && await page.isVisible("#focusCtl"), "Keep going leaves the same timer running");
  });

  fails += await group("stopping", { ...base, viewport: { width: 390, height: 844 } }, async page => {
    await goTab(page, "study"); await shot(page, "study-phone");
    await go(page); await page.waitForTimeout(300); await shot(page, "focus-phone");
    await back(page, 5.1); await page.waitForSelector('#focusJ5 [data-act="j5Stop"]'); await shot(page, "up-phone");
    await page.click('[data-act="focusExit"]'); await page.waitForTimeout(1100);
    check(/5 min done/.test(await txt(page, "#timerPill")), "Off the focus screen, the header asks instead"); await shot(page, "pill-phone");
    await page.click('#timerPill [data-act="j5Stop"]');
    const e = await page.evaluate(() => S.time[S.time.length - 1]);
    check(e.todo === "t1" && Math.round((e.end - e.start) / 6e4) === 5, "Stop here logs the 5 minutes on that to-do");
    await page.evaluate(() => { document.getElementById("notebar")?.remove(); j5Start(); S.timer.start -= 40 * 6e4; ACT.stop(); });
    check(await page.evaluate(() => { const e = S.time[S.time.length - 1]; return !S.timer && e.end - e.start === 5 * 6e4; }), "Walk away for 40 minutes and it only counts 5");
  });

  fails += await group("picking", { now: at(24, 18, 20), mine: { look: "classic", todos: [todos[1]] } }, async page => {
    await goTab(page, "today"); check(/Pick up just 5 things/.test(await main(page)), "Works in Classic look, and for things that aren't school");
    await goTab(page, "study"); check(await page.$(".j5card"), "It's on the Study tab too"); await shot(page, "study");
    await go(page); check(await page.evaluate(() => S.timer.cat === "Other"), "Chores don't count as study time");
    await page.evaluate(() => { ACT.stop(); S.todos = []; render(); });
    check(/putting off/.test(await txt(page, ".j5card")), "Works with nothing on your list");
    const step = title => page.evaluate(t => j5Steps({ title: t, sid: "", school: true })[0], title);
    check(/first problem/.test(await step("Chapter 5 problems")) && /one page/.test(await step("Read chapter 5")), "Steps come from the title");
  });
  return fails;
}
