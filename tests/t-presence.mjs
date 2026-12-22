/* Online/Last seen (Dec 20 "false online"): only current versions' "on" counts, a still mouse doesn't count as use,
   automatic chat lines don't count, and our own "on" write carries the mark. */
import { openApp, goTab, check } from "./harness.mjs";
export default async function run() {
  const { page, errors, done } = await openApp({});
  const bud = (seen) => page.evaluate(s => { const n = Date.now(); s.at = { toMillis: () => n - (s.back || 0) }; return firebase.firestore().doc("people/uBud").set({ seen: s }, { merge: true }); }, seen);
  // jump the page clock forward
  const skip = ms => page.evaluate(ms => { const RN = Date.now.bind(Date); Date.now = () => RN() + ms; }, ms);
  const info = () => page.evaluate(() => (presInfo("uBud") || {}).txt || "");
  try {
    await goTab(page, "today");
    await bud({ on: true, tab: "Today", ago: null }); await page.waitForTimeout(100);
    check(/^Last seen/.test(await info()), "An old version's 'on' write is not shown as Online (" + await info() + ")");
    await bud({ on: true, tab: "Today", ago: 0 }); await page.waitForTimeout(100);
    check(await info() === "Online now · on Today", "A Dec 14-20 version's 'on' write (ago 0) still shows Online");
    await bud({ on: true, tab: "Today", ago: 6e5 }); await page.waitForTimeout(100);
    check(/^Last seen/.test(await info()), "An old 'on' write on top of a left-behind away ago is not Online");
    await bud({ on: true, tab: "\u200bToday" }); await page.waitForTimeout(100);
    check(await info() === "Online now · on Today", "A current version's 'on' write shows Online with the tab name");
    await bud({ on: true, tab: "\u200bToday", back: 110e3 }); await page.waitForTimeout(100);
    check(/^Last seen/.test(await info()), "Online goes stale after 100s with no heartbeat");
    await bud({ on: false, tab: "@", ago: 6e5 }); await page.waitForTimeout(100);
    check(/^Last seen 10 min ago/.test(await info()), "Away write with ago still gives the right Last seen (" + await info() + ")");

    // writing a message reads "sending love…" in the chat, the header and nowhere says "typing"
    await goTab(page, "chat");
    await page.evaluate(() => firebase.firestore().doc("people/uBud").set({ typing: { at: { toMillis: () => Date.now() } } }, { merge: true })); await page.waitForTimeout(150);
    const love = await page.evaluate(() => { presPaint(); return { chat: document.getElementById("chatTyping").textContent, pres: [...document.querySelectorAll("[data-pres]")].map(e => e.textContent) }; });
    check(/ is sending love…$/.test(love.chat) && love.pres.length > 0 && love.pres.every(t => t === "sending love…"), "While they write, it says sending love… (" + love.chat + " | " + love.pres.join(", ") + ")");

    // still mouse: Chrome-style pointer events at the same spot must not count as use
    await page.mouse.move(300, 300); await page.waitForTimeout(50);
    await skip(5 * 6e4);
    for (let i = 0; i < 3; i++) { await page.mouse.move(300, 300); await page.waitForTimeout(30); }
    check(await page.evaluate(() => !presActive()), "Pointer events without real movement don't make you online");
    await page.mouse.move(340, 330, { steps: 3 }); await page.waitForTimeout(50);
    check(await page.evaluate(() => presActive()), "Really moving the mouse does");
    await page.waitForTimeout(1700);
    const tab = await page.evaluate(() => ((__store.get("people/uMe") || {}).seen || {}).tab || "");
    check(tab.startsWith("\u200b") && tab.length > 1, "Our own online write carries the mark plus the tab name");

    // a synthetic (untrusted) event doesn't count either
    await skip(5 * 6e4); await page.evaluate(() => { dispatchEvent(new KeyboardEvent("keydown", { key: "a" })); });
    check(await page.evaluate(() => !presActive()), "Script-made events don't count as use");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
