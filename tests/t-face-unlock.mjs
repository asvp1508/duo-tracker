/* Open Duo with Face ID / fingerprint (Dec 24), on Chromium's pretend fingerprint reader. Passkeys need a real host name,
   so this one opens the app at localhost. */
import { unlock, goTab, check } from "./harness.mjs";
import { at, subjects, shot, group } from "./dec-days.mjs";

const gate = page => page.$("#rlGate");
const shut = page => page.waitForSelector("#rlGate input");
const open = page => page.waitForSelector("#rlGate", { state: "detached", timeout: 8000 });
const face = page => page.evaluate(() => faceGet());
const sealed = page => page.waitForFunction(() => faceOn(), null, { timeout: 8000 });

async function reader(page, prf = true) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("WebAuthn.enable");
  const { authenticatorId } = await cdp.send("WebAuthn.addVirtualAuthenticator", { options: { protocol: "ctap2", ctap2Version: "ctap2_1", transport: "internal", hasResidentKey: true, hasUserVerification: true, hasPrf: prf, isUserVerified: true, automaticPresenceSimulation: true } });
  await page.route(/^http:\/\/localhost/, r => r.continue());
  await page.goto(page.url().replace("127.0.0.1", "localhost"));
  await unlock(page);
  return ok => cdp.send("WebAuthn.setUserVerified", { authenticatorId, isUserVerified: ok });
}
const reload = async page => { await page.reload(); await page.waitForFunction(() => window.duoLoaded === true && me); };

export default async function () {
  const opts = { now: at(24, 21), mine: { subjects }, theirs: {} };
  let fails = 0;
  fails += await group("face unlock", opts, async page => {
    const see = await reader(page);
    await page.evaluate(() => rlLock()); await shut(page);
    check(await page.isVisible('#rlGate [name="face"]') && !(await page.isChecked('#rlGate [name="face"]')), "Lock screen offers it, unticked"); await shot(page, "lock-offer");
    await page.check('[name="face"]'); await page.fill('#rlGate [name="code"]', "1234"); await page.click("#rlGate form button"); await open(page); await sealed(page);
    const kept = await page.evaluate(() => JSON.stringify({ ...localStorage }) + JSON.stringify(S));
    check(!/"code"|"1234"/.test(kept) && (await face(page)).ct.length > 20, "Only a scrambled passcode is kept");

    await reload(page); await open(page); check(true, "Opening the app unlocks it without typing");
    await page.evaluate(() => rlLock()); await shut(page); await page.waitForTimeout(500);
    check(await gate(page), "Locking it yourself doesn't open it straight back up"); await shot(page, "lock-on");
    await page.click('[data-act="faceGo"]'); await open(page); check(true, "The button opens it");

    await goTab(page, "settings"); await page.click('[data-act="rlChg"]');
    for (const [k, v] of [["cur", "1234"], ["a", "5678"], ["b", "5678"]]) await page.fill(`[data-form="rlChange"] [name="${k}"]`, v);
    await page.click('[data-form="rlChange"] .go'); await page.waitForFunction(() => !ui.rlChg); await sealed(page);
    await reload(page); await open(page); check(true, "Changing the passcode here keeps it working");
    await page.evaluate(() => rlSave("9999")); check(!(await page.evaluate(() => faceOn())), "A passcode changed somewhere else turns it off here");

    await goTab(page, "settings"); await page.evaluate(() => render()); await page.click('[data-act="faceForm"]'); await page.fill('[data-form="faceOn"] [name="code"]', "0000"); await page.click('[data-form="faceOn"] .go');
    await page.waitForSelector('.faceset .rlerr'); check(!(await page.evaluate(() => faceOn())), "Turning it on needs the right passcode");
    await page.fill('[data-form="faceOn"] [name="code"]', "9999"); await page.click('[data-form="faceOn"] .go'); await sealed(page); await page.waitForSelector('[data-act="faceOff"]'); await shot(page, "settings");
    /* last: after a wrong try the pretend reader refuses everything */
    await page.evaluate(() => rlLock()); await see(false); await page.click('[data-act="faceGo"]'); await page.waitForSelector(".rlerr");
    check(await gate(page), "The wrong face stays locked out");
    await page.fill('#rlGate [name="code"]', "9999"); await page.click("#rlGate form button"); await open(page); check(true, "The passcode still works");
    await goTab(page, "settings"); await page.click('[data-act="faceOff"]'); check(!(await face(page)), "Turning it off removes it");
  });
  fails += await group("no safe secret", opts, async page => {
    await reader(page, false); await page.evaluate(() => rlLock()); await shut(page);
    await page.check('[name="face"]'); await page.fill('#rlGate [name="code"]', "1234"); await page.click("#rlGate form button"); await open(page);
    await page.waitForFunction(() => lsGet(".faceNo", 0) === 1, null, { timeout: 8000 });
    check(!(await face(page)), "A browser that can't protect the passcode keeps nothing");
  });
  fails += await group("no reader", opts, async page => {
    await page.evaluate(() => rlLock()); await shut(page);
    check(!(await page.$('[name="face"]')), "No reader, no offer");
  });
  return fails;
}
