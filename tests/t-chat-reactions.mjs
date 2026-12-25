/* Chat: reactions, star, pin, unsend one text, on a laptop and with a finger */
import { openApp, goTab, check, ME } from "./harness.mjs";
import { chatDocs, myChat, budChat } from "./chat-seed.mjs";
const bub = id => `#chatLog [data-mid="${id}"] .bub`;
const text = (page, q) => page.evaluate(q => (document.querySelector(q) || {}).textContent || "", q);

export default async function () {
  const { page, errors, done } = await openApp({ extra: chatDocs(), theirs: { nick: "Dhiya" } });
  try {
    await goTab(page, "chat"); await page.waitForSelector(bub("b3"));
    await page.dblclick(bub("b1")); await page.waitForTimeout(80);
    check((await myChat(page)).rx.b1 === "❤️" && /❤️/.test(await text(page, '[data-mid="b1"] .rxs')), "Double-tap hearts a text");
    await page.dblclick(bub("b1")); await page.waitForTimeout(80);
    check(!("b1" in (await myChat(page)).rx) && !(await page.$('[data-mid="b1"] .rxs')), "Again takes it back");
    await page.click(bub("b2"), { button: "right" }); await page.click('.cmre [data-id="b2|😂"]'); await page.waitForTimeout(60);
    await budChat(page, () => ({ rx: { b2: "😂", m1: "🔥" } })); await page.waitForTimeout(80);
    check(/😂2/.test(await text(page, '[data-mid="b2"] .rxs')) && /🔥/.test(await text(page, '[data-mid="m1"] .rxs')), "Both reactions show, the same emoji is counted together");

    await page.click(bub("b2"), { button: "right" }); await page.click("[data-act=cmStar]");
    await page.click(bub("b2"), { button: "right" }); await page.click("[data-act=cmPin]"); await page.waitForTimeout(80);
    let d = await myChat(page); check(d.st.b2.x.includes("12 Main St") && d.pin.id === "b2" && /12 Main St/.test(await text(page, "#chatPin")), "Star and pin save, the pin sits on top");
    await budChat(page, (_, at) => ({ pin: { at, id: "m1", f: "uMe", t: at - 9e5, x: "did you finish the lab?" } }), Date.now() + 5e3); await page.waitForTimeout(80);
    check(/finish the lab/.test(await text(page, "#chatPin")), "My duo's newer pin replaces mine");
    await page.click("#chatPin .x"); await page.waitForTimeout(80); check(!(await text(page, "#chatPin")), "Unpinning clears it for both");

    await page.click(bub("m2"), { button: "right" }); await page.click("[data-act=cmUnsend]"); check((await myChat(page)).m.some(x => x.id === "m2"), "Unsend asks once more");
    await page.click("[data-act=cmUnsend]"); await page.waitForTimeout(80); d = await myChat(page);
    check(!d.m.some(x => x.id === "m2") && d.m.some(x => x.id === "m1") && d.ux.includes("m2") && !(await page.$(bub("m2"))), "Only that text is gone");
    await page.click(bub("b3"), { button: "right" }); check(!(await page.$("[data-act=cmUnsend]")), "I can't unsend my duo's texts"); await page.keyboard.press("Escape");
    await budChat(page, c => ({ m: c.m.filter(x => x.id !== "b2"), ux: ["b2"] })); await page.waitForTimeout(80);
    await page.click("[data-act=chatPanel]"); await page.click('.cptabs [data-id="starred"]'); check(/Nothing starred/.test(await text(page, "#cpBody")), "A text my duo took back leaves my stars too");
    await page.keyboard.press("Escape"); check(!(await page.$(".csheet")), "Esc closes the page");

    /* finger: hold for the menu; the tap that ends the hold does nothing else */
    const touch = (type, id) => page.evaluate(([type, q]) => { const e = document.querySelector(q), r = e.getBoundingClientRect(), t = new Touch({ identifier: 1, target: e, clientX: r.left + 9, clientY: r.top + 9 }); e.dispatchEvent(new TouchEvent(type, { bubbles: true, cancelable: true, touches: type === "touchend" ? [] : [t], changedTouches: [t] })); if (type === "touchend") e.click(); }, [type, bub(id)]);
    await touch("touchstart", "b1"); await page.waitForTimeout(520); check(await page.$("#cMenu"), "Holding a text opens the menu");
    await touch("touchend", "b1"); check(await page.$("#cMenu") && !(await page.$(".msg.sel")), "Letting go keeps it open"); await page.keyboard.press("Escape");
    await touch("touchstart", "b1"); await touch("touchend", "b1"); check(await page.$('.msg.sel[data-mid="b1"]'), "A quick tap still shows the buttons");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
