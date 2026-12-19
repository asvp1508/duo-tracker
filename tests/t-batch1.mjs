/* Study together, test prep planner, Week Wrapped, duo bets, forgotten-timer check */
import { openApp, goTab, check, ME, BUD } from "./harness.mjs";
const D = n => { const x = new Date(Date.now() - 3 * 36e5 + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const H = 36e5, now = Date.now();
const subjects = [{ id: "s1", name: "Calculus", color: "#4f8cff" }, { id: "s2", name: "Chemistry", color: "#ff7a59" }];

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("together + planner + bets", async () => {
    const { page, errors, done } = await openApp({
      mine: { subjects, events: [{ id: "e1", title: "Chem unit test", date: D(4), type: "test", subjectId: "s2", w: "major" }],
        time: [{ id: "a", cat: "Study", subjectId: "s2", start: now - 26 * H, end: now - 25 * H }, { id: "b", cat: "Study", subjectId: "s1", start: now - 8 * 864e5, end: now - 8 * 864e5 + 2 * H }],
        timer: { cat: "Study", subjectId: "s1", start: now - 20 * 6e4 } },
      theirs: { subjects, nick: "Dhiya", timer: { cat: "Study", subjectId: "s2", start: now - 30 * 6e4 },
        time: [{ id: "c", cat: "Study", subjectId: "s2", start: now - 26 * H + 30 * 6e4, end: now - 25 * H + 30 * 6e4 }],
        bets: [{ id: "bt1", to: ME.uid, m: "study", stake: "buys boba", a: D(0), b: D(6), at: now }] },
    });
    await page.waitForTimeout(600);
    const txt = await page.textContent("#main");
    check(/Studying together with/.test(txt), "Today shows the studying-together card when both timers run");
    check(/Prep: Chem unit test/.test(txt), "Quest side quests include today's prep");
    check(/I'm in/.test(txt), "An incoming bet can be accepted from Today");
    await page.screenshot({ path: "/tmp/b1-today.png", fullPage: true });
    const xp = await page.evaluate(() => document.querySelector(".q-lv .num")?.textContent);
    await page.click('[data-act="betYes"]'); await page.waitForTimeout(300);
    const ans = await page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k)))).betAns);
    check(ans && ans.bt1 === 1, "Accepting a bet is saved in my own data");
    await goTab(page, "duo"); await page.waitForTimeout(300);
    const dt = await page.textContent("#main");
    check(/Bets/.test(dt) && /studies more/.test(dt), "Duo tab lists the bet with a live score");
    check(/Study together|Invite sent/.test(dt), "Duo tab has the study together invite button");
    await page.screenshot({ path: "/tmp/b1-duo.png", fullPage: true });
    await goTab(page, "calendar"); await page.waitForTimeout(200);
    await page.click('[data-act="planH"][data-d="1"]'); await page.waitForTimeout(200);
    const ct = await page.textContent("#main");
    check(/Test prep/.test(ct) && /Chem unit test/.test(ct), "Calendar shows the test prep plan");
    check(/7h 00m goal/.test(ct), "Plus button raises the prep goal (6h major → 7h)");
    await page.screenshot({ path: "/tmp/b1-cal.png" });
    await page.evaluate(() => { location.hash = "today"; });
    await page.waitForTimeout(200);
    await page.evaluate(() => document.querySelector('[data-act="focus"]')?.click());
    await page.waitForTimeout(1500);
    check(/Dhiya/.test(await page.textContent("#focusDuo").catch(() => "")), "Focus screen shows the duo studying alongside");
    await page.screenshot({ path: "/tmp/b1-focus.png" });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

  await run("wrapped", async () => {
    const t = [];
    for (let i = 1; i < 12; i++) t.push({ id: "w" + i, cat: "Study", subjectId: i % 2 ? "s1" : "s2", start: now - i * 864e5 + 2 * H, end: now - i * 864e5 + 2 * H + (30 + i * 9) * 6e4 });
    const { page, errors, done } = await openApp({ mine: { subjects, time: t, gymSets: [] }, theirs: { subjects, time: t.slice(0, 5) } });
    await goTab(page, "stats");
    await page.click('[data-act="wrapOpen"][data-id="lwk"]');
    await page.waitForSelector("#wrap .wslide.on");
    const n = await page.$$eval("#wrap .wslide", s => s.length);
    check(n >= 6, "Wrapped has " + n + " slides");
    for (let i = 0; i < n - 1; i++) { await page.click("#wrap .wnav.r"); await page.waitForTimeout(80); }
    await page.waitForTimeout(900);
    const px = await page.evaluate(() => { const c = document.getElementById("wrapCv"); const d = c.getContext("2d").getImageData(540, 300, 1, 1).data; return d[0] + d[1] + d[2]; });
    check(px > 0, "the summary card is drawn on the last slide");
    await page.screenshot({ path: "/tmp/b1-wrap-last.png" });
    await page.click("#wrap .wnav.l"); await page.click("#wrap .wnav.l"); await page.click("#wrap .wnav.l"); await page.waitForTimeout(1200);
    await page.screenshot({ path: "/tmp/b1-wrap-mid.png" });
    await page.click('#wrap [data-act="wrapClose"]');
    check(!(await page.$("#wrap")), "Wrapped closes");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

  await run("forgotten timer", async () => {
    const { page, errors, done } = await openApp({ mine: { subjects, timer: { cat: "Study", subjectId: "s1", start: now - 5 * H, seen: now - 4 * H } } });
    await page.waitForSelector("#tmChk", { timeout: 25000 });
    check(/running for/.test(await page.textContent("#tmChk")), "A 5h timer nobody touched for 4h asks before counting it");
    await page.screenshot({ path: "/tmp/b1-timer.png" });
    await page.click('#tmChk [data-tm="cut"]'); await page.waitForTimeout(300);
    const st = await page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k)))));
    const e = st.time[st.time.length - 1];
    check(!st.timer && e && Math.abs((e.end - e.start) - 1 * 36e5) < 6e4, "Stop-at-last-seen logs just the 1h before you left");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
