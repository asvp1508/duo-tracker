/* Daily duo question, bucket list, time capsule, streak freezes, seasons, voice notes, editing messages */
import { openApp, goTab, check, ME } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const state = page => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k)))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("duo question, bucket list, capsule", async () => {
    const { page, errors, done } = await openApp({ mine: {}, theirs: { dq: { [D(0)]: "Learning to cook biryani" }, bucket: [{ id: "bk1", text: "Sunrise hike", at: now - 864e5 }],
      caps: [{ id: "cp1", to: ME.uid, text: "Hey future us!", open: D(-1), at: now - 30 * 864e5 }, { id: "cp2", to: ME.uid, text: "secret", open: D(40), at: now }] } });
    page.on("dialog", d => d.accept("so worth it"));
    let txt = await page.textContent("#main");
    check(/DUO QUESTION/.test(txt) && !/biryani/.test(txt), "Today shows the question and hides their answer until I answer");
    await page.fill('form[data-form="dq"] input', "Speed cubing"); await page.click('form[data-form="dq"] button'); await page.waitForTimeout(200);
    txt = await page.textContent("#main");
    check(/biryani/.test(txt) && /Speed cubing/.test(txt), "Answering reveals both answers");
    await goTab(page, "duo"); await page.waitForTimeout(200);
    await page.fill('form[data-form="bucket"] input', "Watch a meteor shower"); await page.click('form[data-form="bucket"] button'); await page.waitForTimeout(200);
    check((await page.$$(".bucket li")).length === 2, "Bucket list shows both people's items");
    await page.click('[data-act="bucketDo"][data-id="bk1"]'); await page.waitForTimeout(300);
    const st = await state(page);
    check(st.bucketDid && st.bucketDid.bk1 && st.bucketDid.bk1.note === "so worth it", "Ticking their item is saved on my side with a note");
    txt = await page.textContent(".caps");
    check(/Open it/.test(txt) && /days to go/.test(txt) && !/secret/.test(txt), "Capsules: one ready to open, one still sealed");
    await page.click('[data-act="capOpen"]'); await page.waitForTimeout(200);
    check(/Hey future us!/.test(await page.textContent(".caps")), "Opening shows the letter");
    await page.click('[data-act="capNew"]'); await page.fill('form[data-form="cap"] textarea', "Remember this winter");
    await page.click('form[data-form="cap"] [data-capd]'); await page.click('form[data-form="cap"] button.go'); await page.waitForTimeout(200);
    check((await state(page)).caps.length === 1, "Writing a capsule saves it");
    await page.screenshot({ path: "/tmp/b3-duo.png", fullPage: true });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

  await run("freeze + season", async () => {
    const water = {}; for (let i = 0; i < 17; i++) { const d = D(-i); if (d.slice(0, 7) === D(0).slice(0, 7)) water[d] = 3; }
    const days = {}; for (let i = 2; i < 8; i++) days[D(-i)] = true;
    const { page, errors, done } = await openApp({ mine: { water, skills: [{ id: "k1", name: "Reading", days }], time: [{ id: "t", cat: "Study", start: now - 5 * 864e5, end: now - 5 * 864e5 + 3 * H }] } });
    await page.waitForTimeout(500);
    check(/You missed yesterday/.test(await page.textContent("#main")), "Today offers a streak freeze for yesterday's miss");
    await page.click('[data-act="frzUse"]'); await page.waitForTimeout(300);
    const st = await state(page);
    check(st.frozen && st.frozen[D(-1)] && st.frozen[D(-1)][0] === "k1", "The freeze is saved for yesterday");
    check(await page.evaluate(() => !document.querySelector(".frzcard")), "The offer goes away");
    const n = Object.keys(water).length;
    await page.waitForTimeout(4500);
    await goTab(page, "settings"); await page.waitForTimeout(200);
    const s2 = await state(page);
    if (n >= 15) check(s2.seasons && s2.seasons[D(0).slice(0, 7)], "15 active days this month earns the season");
    check(/Seasons/.test(await page.textContent("#main")), "Settings shows Seasons");
    if (n >= 15) { await page.click('.season [data-act="theme"]'); await page.waitForTimeout(200); check(/^s-\d+$/.test((await state(page)).theme), "An earned season theme can be used"); }
    await page.screenshot({ path: "/tmp/b3-season.png" });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });

  await run("voice note + edit", async () => {
    const { page, errors, done } = await openApp({ mine: {}, theirs: {} });
    await goTab(page, "chat"); await page.waitForTimeout(500);
    await page.fill("#chatIn", "helo"); await page.click('form[data-form="chat"] button.go'); await page.waitForTimeout(300);
    await page.hover(".msg.me .bub"); await page.click('.msg.me [data-act="chatEdit"]');
    await page.fill("#chatIn", "hello"); await page.click('form[data-form="chat"] button.go'); await page.waitForTimeout(300);
    const t = await page.textContent("#chatLog");
    check(/hello/.test(t) && /edited/.test(t) && !/helo\b/.test(t), "Editing rewrites the message and marks it edited");
    await page.click("#vnBtn"); await page.waitForTimeout(2200);
    check(/Send/.test(await page.textContent("#vnBtn")), "Mic button turns into a recording timer");
    await page.click("#vnBtn"); await page.waitForTimeout(1200);
    const has = await page.evaluate(() => [...window.__store.keys()].some(k => /parts\/vn-/.test(k)));
    check(has, "The clip is stored in my own parts folder");
    check(await page.$("#chatLog .vn"), "A voice note bubble shows in chat");
    await page.click("#chatLog .vplay"); await page.waitForTimeout(400);
    await page.screenshot({ path: "/tmp/b3-chat.png" });
    const st = await state(page);
    check(!Object.keys(st).some(k => /^vn-/.test(k)), "Voice data isn't put into my main save");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
