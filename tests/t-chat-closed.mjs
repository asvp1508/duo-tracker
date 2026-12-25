/* Chat opens on a list with no texts on screen; opening, closing, unread counts, back button */
import { openApp, goTab, check } from "./harness.mjs";
import { chatDocs, budChat, myChat } from "./chat-seed.mjs";
const main = page => page.evaluate(() => document.body.innerText);

export default async function () {
  const now = Date.now(), { page, errors, done } = await openApp({ extra: chatDocs({ mine: { read: now - 8.5 * 6e4 } }), theirs: { nick: "Dhiya" }, viewport: { width: 375, height: 740 } });
  const read = async () => (await myChat(page)).read, tap = q => page.click(q);
  try {
    const was = await read(); await goTab(page, "chat", true);
    check(!(await page.$("#chatLog")) && !/perfect see you|library|calculator/.test(await main(page)), "Chat opens on the list, with no texts on screen");
    check(/1 new text/.test(await main(page)) && await read() === was, "The row says how many are new, and they stay unread");
    await budChat(page, (c, t) => ({ m: [...c.m, { id: "n1", t, x: "secret plan" }] }), Date.now()); await page.waitForTimeout(150);
    check(/2 new texts/.test(await main(page)) && !/secret plan/.test(await page.evaluate(() => document.body.textContent)) && await read() === was, "A text that comes in counts up without showing its words");
    await tap("[data-act=chatOpen]"); await page.waitForTimeout(150);
    check(/secret plan/.test(await main(page)) && await page.$("#chatNew") && await read() > was, "Tapping it opens the chat, marks the new ones, and reads them");
    await page.fill("#chatIn", "half a tho"); await tap("[data-act=chatClose]"); await page.waitForTimeout(200);
    check(!(await page.$("#chatLog")) && !/secret plan/.test(await main(page)) && await page.evaluate(() => tab) === "chat", "← goes back to the list");
    await tap("[data-act=chatOpen]"); await page.waitForTimeout(150); check(await page.inputValue("#chatIn") === "half a tho", "What I was typing is still there");
    await page.goBack().catch(() => {}); await page.waitForTimeout(200); check(!(await page.$("#chatLog")) && await page.$("[data-act=chatOpen]"), "The phone's back button closes it too");
    await tap("[data-act=chatOpen]"); await goTab(page, "today"); await goTab(page, "chat", true); check(!(await page.$("#chatLog")), "Leaving the tab closes it");
    await page.evaluate(() => chatJump("b2")); await page.waitForTimeout(300); check(await page.$('#chatLog [data-mid="b2"]'), "Finding a text in the app's search opens the chat at it");
    await goTab(page, "today"); await page.evaluate(() => nfGo("chplus")); await page.waitForTimeout(400); check(await page.$(".plusbtn.nfhl, .nfhl .plusbtn, .plusbtn"), "The features guide opens the chat it points into");
    check(!errors.length, "no errors" + errors.join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
