/* Voice notes and editing sent messages */
import { openApp, goTab, check, ME } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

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
