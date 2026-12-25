/* Chat: send later (both sides), text effects, stickers */
import { openApp, goTab, check } from "./harness.mjs";
import { chatDocs, myChat, budChat } from "./chat-seed.mjs";
const text = (page, q) => page.evaluate(q => (document.querySelector(q) || {}).textContent || "", q);

export default async function () {
  const { page, errors, done } = await openApp({ extra: chatDocs(), theirs: { nick: "Dhiya" } });
  const send = async t => { await page.fill("#chatIn", t); await page.click(".chatbar .go"); await page.waitForTimeout(80); };
  try {
    await goTab(page, "chat"); await page.click("[data-act=chatPlus]"); await page.click("[data-act=laterOpen]"); await page.click(".lqs button"); await send("good luck on the test");
    let d = await myChat(page); const q = d.q[0];
    check(d.q.length === 1 && q.t > Date.now() + 35e5 && !d.m.some(x => x.id === q.id), "A scheduled text waits outside the normal messages");
    check(/good luck/.test(await text(page, ".msg.wait")) && /Sends/.test(await text(page, ".msg.wait")) && !(await page.$("#chatRe .rbar")), "I see it waiting");
    await page.click("[data-act=laterNow]"); await page.waitForTimeout(80); d = await myChat(page);
    check(!d.q.length && d.m.at(-1).id === q.id && Math.abs(d.m.at(-1).t - Date.now()) < 3e3, "Send now sends it");
    await page.evaluate(() => { ui.at = Date.now() + 36e5; }); await send("never mind"); await page.click("[data-act=laterX]"); await page.waitForTimeout(80);
    d = await myChat(page); check(!d.q.length && !JSON.stringify(d.m).includes("never mind"), "Cancel means it's never sent");
    await page.evaluate(() => { ui.at = Date.now() + 5600; }); await send("on time"); check((await myChat(page)).q.length === 1, "Set for a few seconds from now");

    await budChat(page, (_, t) => ({ q: [{ id: "bq", t, x: "surprise" }] }), Date.now() + 1500); await page.waitForTimeout(300);
    check(!/surprise/.test(await text(page, "#chatLog")) && await page.evaluate(() => chatUnread() === 0), "My duo's scheduled text stays hidden before its time");
    await goTab(page, "today"); await page.waitForTimeout(1900);
    check(await page.evaluate(() => chatUnread() === 1) && /surprise/.test(await text(page, "#toastMsg")), "Then it arrives by itself, with the usual alert");
    await goTab(page, "chat"); check(/surprise/.test(await text(page, "#chatLog")), "It's in the chat"); await page.waitForTimeout(4000);
    d = await myChat(page); check(!d.q.length && d.m.at(-1).x === "on time", "Mine moved into the normal messages when its time came");

    await page.click("[data-act=chatPlus]"); await page.click('[data-act=fxPick][data-id="confetti"]'); check(/Confetti/.test(await text(page, "#chatRe")), "A picked effect shows above the box");
    await send("we did it"); d = await myChat(page); check(d.m.at(-1).fx === "confetti" && await page.$("#fxCv") && !(await page.$("#chatRe .rbar")), "Confetti goes with the text and plays");
    await send("plain"); check(!(await myChat(page)).m.at(-1).fx, "The next text is plain again");
    await page.evaluate(() => fxStop()); await budChat(page, (c, t) => ({ m: [...c.m, { id: "fx1", t, x: "BOOM", fx: "slam" }] }), Date.now()); await page.waitForTimeout(480);
    check(await page.$('[data-mid="fx1"] .slam'), "My duo's slam plays when I see it"); await page.waitForTimeout(800); await page.evaluate(() => chatPaint()); await page.waitForTimeout(400); check(!(await page.$(".slam")), "Once");

    await page.fill("#chatIn", "half a tho"); await page.click("[data-act=chatPlus]"); await page.click('[data-act=trayOpen][data-id="stickers"]'); await page.fill("#trayQ", "gym"); check(await page.locator(".skgrid button").count() === 1, "Stickers can be searched");
    await page.click(".skgrid button"); await page.waitForTimeout(100); d = await myChat(page);
    check(d.m.at(-1).sk === "1f4aa" && d.m.at(-1).x === "💪" && await page.evaluate(() => document.getElementById("chatIn").value) === "half a tho", "It sends alone and my half-typed text stays");
    check(await page.waitForSelector(".stkno"), "No internet for the picture: the emoji itself shows");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
