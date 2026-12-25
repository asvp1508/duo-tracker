/* js/push/sw-push.js in a real service worker: a push shows an alert, unless an open Duo tab already has it.
   Headless browsers refuse notifications, so the worker's showNotification is swapped for one that keeps a list. */
import { openApp, check } from "./harness.mjs";
export default async function () {
  let fails = 0;
  const { page, port, done } = await openApp({ mine: {} }), origin = "http://127.0.0.1:" + port, ctx = page.context();
  try {
    const cdp = await ctx.newCDPSession(page);
    let id; cdp.on("ServiceWorker.workerRegistrationUpdated", e => { id = e.registrations[0]?.registrationId ?? id; });
    await cdp.send("ServiceWorker.enable");
    await page.evaluate(async () => { await navigator.serviceWorker.register("sw.js"); swReg = await navigator.serviceWorker.ready; });
    await page.waitForFunction(() => navigator.serviceWorker.controller);
    const sw = ctx.serviceWorkers()[0] || await ctx.waitForEvent("serviceworker", { timeout: 10000 });
    await sw.evaluate(() => { self.shown = []; self.registration.showNotification = async (t, o) => { self.shown.push([t, o.body, o.tag, o.data.tab].join("|")); }; });
    const push = async (d, want) => {
      await sw.evaluate(() => { self.shown.length = 0; });
      await cdp.send("ServiceWorker.deliverPushMessage", { origin, registrationId: id, data: JSON.stringify({ data: d }) });
      let L = []; for (let i = 0; i < (want ? 40 : 8) && !L.length; i++) { await page.waitForTimeout(200); L = await sw.evaluate(() => self.shown); }
      return L; };
    const text = i => ({ kind: "chat", id: i, title: "Dee", body: "New message", tag: "duo-chat-b", tab: "chat" });
    check((await push(text("m1"), true)).join() === "Dee|New message|duo-chat-b|chat", "a push shows an alert");
    await page.evaluate(() => { (CHAT.b ||= { m: [] }).m.push({ id: "m2", t: 1, x: "a" }); });
    check(!(await push(text("m2"))).length, "no second alert for a text already on screen");
    check((await push({ kind: "due", id: "d", title: "One thing today", body: "Essay", tag: "duo-due", tab: "calendar" }, true)).length === 1, "due dates always show");
  } catch (e) { fails++; console.log("  " + e.message); }
  await done();
  return fails;
}
