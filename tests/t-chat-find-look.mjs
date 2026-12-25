/* Chat: search, photos, look, jump buttons for new texts */
import { openApp, goTab, check } from "./harness.mjs";
import { chatDocs, budChat } from "./chat-seed.mjs";
const text = (page, q) => page.evaluate(q => (document.querySelector(q) || {}).textContent || "", q);

export default async function () {
  const now = Date.now(), extra = chatDocs({ old: 100, mine: { read: now - 9.5 * 6e4 } });
  const { page, errors, done } = await openApp({ extra, theirs: { nick: "Dhiya" } });
  const top = () => page.evaluate(() => { const l = document.getElementById("chatLog"); return l.scrollHeight - l.scrollTop - l.clientHeight; });
  try {
    await goTab(page, "chat"); check(/New/.test(await text(page, "#chatNew")), "A New line marks where my unread texts start");
    check(await page.isHidden("#cjUp") && await page.isHidden("#cjDown"), "No jump buttons when everything new is on screen");
    await page.evaluate(() => { document.getElementById("chatLog").scrollTop = 0; }); await page.waitForTimeout(80);
    await budChat(page, (c, t) => ({ m: [...c.m, { id: "late", t, x: "you there?" }] }), Date.now()); await page.waitForTimeout(100);
    check(/↓1 new/.test(await text(page, "#cjDown")) && await top() > 500, "Scrolled up: a new text counts on the button and doesn't move me");
    await page.click("#cjDown"); await page.waitForTimeout(900); check(await top() < 5 && await page.isHidden("#cjDown"), "It takes me down");

    await page.click("[data-act=chatPanel]"); await page.fill("#cpQ", "reply 3"); check(/reply \d*3/.test(await text(page, "#cpOut .cprow")), "Search finds texts");
    await page.fill("#cpQ", "note 2"); await page.locator("#cpOut .cprow button").last().click(); await page.waitForTimeout(700);
    check(await page.evaluate(() => { const r = document.querySelector('[data-mid="aold2"]').getBoundingClientRect(), l = document.getElementById("chatLog").getBoundingClientRect(); return r.top > l.top && r.bottom < l.bottom; }), "Tapping one jumps to it, even past the first page");

    await page.click("[data-act=chatPanel]"); await page.click('.cptabs [data-id="look"]'); await page.click('[data-id="w:dusk"]'); await page.click('[data-id="m:mint"]'); await page.click('[data-id="f:book"]'); await page.keyboard.press("Escape");
    const st = await page.evaluate(() => { const b = getComputedStyle(document.querySelector('[data-mid="m1"] .bub')); return [getComputedStyle(document.getElementById("chatLog")).backgroundImage, b.backgroundColor, b.color, getComputedStyle(document.querySelector('[data-mid="m1"] .bt')).fontFamily]; });
    check(/gradient/.test(st[0]) && st[1] === "rgb(143, 224, 192)" && st[2] === "rgb(16, 19, 26)" && /Garamond/.test(st[3]), "Wallpaper, bubble color with readable letters, and font apply");
    await page.click("[data-act=chatPanel]"); await page.evaluate(() => { change(() => { S.mgOn = true; S.timer = { start: Date.now(), cat: "Study" }; S.sess = { mg: { text: "x", at: Date.now() } }; }); });
    check(!(await page.$(".csheet")) && await page.$(".lockcard"), "Study lock closes every chat page");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
