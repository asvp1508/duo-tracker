/* Calls when things go wrong: declined, both calling at once, a dropped line, no route between the networks */
import { check, BUD, ME } from "./harness.mjs";
import { pair, live, snap, press } from "./call-pair.mjs";
const call = (p, id) => p.page.evaluate(id => { vcCall(id); }, id);

export default async function () {
  const P = await pair(), { a, b } = P;
  try {
    await call(a, BUD.uid); await b.page.waitForSelector("#vcall.vinc"); await press(b, "dec"); await a.page.waitForSelector(".vover");
    check(/can't talk right now/.test(await a.page.textContent(".vover")) && await a.page.evaluate(() => !vc), "Declining tells the caller"); await a.page.click('[data-vc="home"]');
    P.wire(false); await call(a, BUD.uid); await call(b, ME.uid); await a.page.waitForFunction(() => vc.st === "ring" && vc.pc && vc.pc.localDescription); await b.page.waitForFunction(() => vc.st === "ring" && vc.pc && vc.pc.localDescription); P.wire(true);
    await live(a); await live(b); check(await a.page.evaluate(() => vc.id) === await b.page.evaluate(() => vc.id), "Both pressing Call at once lands in one call");
    const was = await a.page.evaluate(() => vc.start); for (const p of [a, b]) await p.page.evaluate(() => vcLost());
    await a.page.waitForFunction(() => vc && !vc.live); await live(a); await live(b); check(await a.page.evaluate(() => vc.start) === was, "A dropped call reconnects by itself");
    await press(a, "end"); await b.page.waitForFunction(() => vc && vc.st === "alone"); await press(b, "end"); for (const p of [a, b]) await p.page.click('[data-vc="home"]');
    /* relay only and no relay server: the devices can never reach each other */
    for (const p of [a, b]) await p.page.evaluate(() => { const R = RTCPeerConnection; window.RTCPeerConnection = function (o) { return new R({ ...o, iceTransportPolicy: "relay" }); }; const w = window.setTimeout; window.setTimeout = (f, ms, ...x) => w(f, ms === 25e3 ? 1500 : ms, ...x); });
    await call(a, BUD.uid); await b.page.waitForSelector("#vcall.vinc"); await press(b, "acc"); await a.page.waitForSelector(".vover"); await b.page.waitForSelector(".vover");
    for (const p of [a, b]) check(/relay key/.test(await p.page.textContent(".vover")) && await p.page.isVisible('[data-vc="meet"]'), "A blocked call says why and offers a way through");
    await snap(a, "call-blocked"); await press(a, "key"); await a.page.waitForSelector('[name="turnApp"]:visible'); check(await a.page.evaluate(() => tab === "settings"), "Add a relay key opens the right setting");
    check(!a.errors.length && !b.errors.length, "No script errors " + [...a.errors, ...b.errors].join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await P.done(); }
}
