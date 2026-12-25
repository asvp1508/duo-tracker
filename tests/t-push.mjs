/* Alerts card in Settings: the one-time steps, turning alerts on, the choices, and telling the sender. (Real push can't run without Firebase.) */
import { openApp, goTab, check } from "./harness.mjs";
const URL_ = "https://script.google.com/macros/s/AKtest_1-2/exec";
export default async function () {
  let fails = 0;
  try {
    const { page, errors, done } = await openApp({ mine: {} });
    const told = [];
    await page.route(/script\.google\.com/, r => { told.push(r.request().postData()); return r.fulfill({ contentType: "application/json", headers: { "access-control-allow-origin": "*" }, body: '{"ok":true,"sent":1}' }); });
    const text = () => page.textContent("#main"), wait = ms => page.waitForTimeout(ms);
    await goTab(page, "settings");
    await page.click('[data-act="pushMore"]'); await wait(100);
    check(/Step 1 of 5/.test(await text()), "Settings shows the first step");
    await page.fill('form[data-form="vapid"] input', "B" + "x".repeat(86)); await page.click('form[data-form="vapid"] button'); await wait(200);
    check(/Step 2 of 5/.test(await text()), "saving the key moves on");
    await page.evaluate(() => { navigator.clipboard.writeText = async t => { window.__copied = t; }; });
    await page.click('[data-act="pushCopy"]'); await page.waitForFunction(() => window.__copied);
    check(await page.evaluate(() => { new Function(window.__copied); return /function doPost/.test(window.__copied) && /function sendAll_/.test(window.__copied) && !/<html/i.test(window.__copied); }), "Copy script gives the whole script");
    await page.click("text=Next step"); await wait(100); await page.evaluate(() => { window.__copied = ""; }); await page.click('[data-act="pushCopy"]'); await page.waitForFunction(() => window.__copied);
    check(await page.evaluate(() => JSON.parse(window.__copied).webapp.access === "ANYONE_ANONYMOUS"), "Copy settings gives the manifest");
    await page.click("text=Next step"); await page.click("text=Next step"); await wait(100);
    await page.fill('form[data-form="pushUrl"] input', URL_); await page.click('form[data-form="pushUrl"] button'); await wait(200);
    check(await page.$('[data-act="pushOnB"]'), "after the last step, Turn on appears");

    await page.evaluate(() => { swReg = {}; Notification.requestPermission = async () => "granted"; firebase.messaging = () => ({ getToken: async () => "tok1", deleteToken: async () => {} }); });
    await page.click('[data-act="pushOnB"]'); await page.waitForSelector('[data-act="pushTest"]');
    const doc = () => page.evaluate(async () => (await pushDoc().get()).data());
    check((await doc()).tokens[0].t === "tok1" && (await doc()).tz, "this device is saved for the sender"); check(told.includes("set"), "the sender is told about it");
    await page.click('[data-act="pushMore"]'); await wait(100);
    await page.click('[data-act="pushPick"][data-id="due"]'); await wait(200); check((await doc()).set.due === false, "a switched-off kind is saved");
    await page.click('[data-act="pushTest"]'); await wait(300); check(told.includes("test") && (await doc()).test > 0, "Send a test reaches the sender");

    told.length = 0; await page.evaluate(() => { /* Firestore shows your own text twice: straight away as pending, then saved */
      const t = Date.now() + 1000, doc = (m, p) => ({ exists: true, data: () => ({ m }), metadata: { hasPendingWrites: p } }), m = [{ id: "n1", t, x: "hello" }];
      chatTake(me, doc([], false)); chatTake(me, doc(m, true)); chatTake(me, doc(m, false)); chatTake(me, doc(m, false)); }); await wait(300);
    check(told.filter(x => x === "chat").length === 1, "sending a text tells the sender once (" + told + ")");
    await page.evaluate(async () => { vc = { id: "c9", peer: "x", role: "out", st: "ring" }; await vcWrite({ id: "c9", to: "x", st: "ring" }); vc = null; }); await wait(200);
    check(told.includes("call"), "calling tells the sender");
    check(await page.evaluate(() => { const k = Object.keys(CHAT).find(k => k !== me) || "zz"; (CHAT[k] ||= { m: [] }).m.push({ id: "seen1", t: 1, x: "a" }); return pushHave({ kind: "chat", id: "seen1" }) && !pushHave({ kind: "chat", id: "nope" }); }), "an open app only claims texts it really has");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
