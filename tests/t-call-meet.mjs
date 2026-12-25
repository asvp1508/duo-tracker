/* Calls like Google Meet: ring, join, camera, mute, hand, reactions, screen share, small call, leave and rejoin */
import { goTab, check, ME, BUD } from "./harness.mjs";
import { pair, live, plays, snap, press } from "./call-pair.mjs";

export default async function () {
  const P = await pair([{ width: 1280, height: 760 }, { width: 390, height: 844 }]), { a, b } = P;
  try {
    await goTab(a.page, "chat"); await a.page.click(".callb");
    check(await a.page.isVisible("#vcall .vfoot") && !(await a.page.$(".callmenu")), "One tap on Call starts it, no menu");
    await b.page.waitForSelector("#vcall.vinc"); await a.page.waitForFunction(() => vc.st === "ring"); await snap(a, "call-ringing"); await snap(b, "call-incoming");
    check(await b.page.evaluate(() => !vc.ms && !vc.cam), "Their camera and mic stay off until they join");
    await press(b, "cam"); await press(b, "acc"); await live(a); await live(b);
    check(await plays(a, ".them") && await plays(b, ".them"), "Both people see each other");
    check(await a.page.evaluate(() => { const s = document.getElementById("vcAudio").srcObject; return s.getAudioTracks()[0].readyState === "live" && !document.getElementById("vcAudio").paused; }), "And hear each other");
    await a.page.waitForTimeout(400); await snap(a, "call-laptop"); await snap(b, "call-phone");
    await a.page.keyboard.press("Control+d"); await b.page.waitForSelector(".them .vmoff:not([hidden])"); check(await a.page.evaluate(() => vc.ms.getAudioTracks()[0].enabled === false), "Ctrl+D mutes, and the other side sees it");
    await a.page.keyboard.press("Control+e"); await b.page.waitForFunction(() => !document.querySelector("#vcall .them.vid")); check(await a.page.evaluate(() => vc.ms.getVideoTracks().length === 0), "Camera off really stops the camera");
    await snap(b, "call-cam-off"); await press(a, "cam"); await press(a, "mic"); await b.page.waitForSelector("#vcall .them.vid"); check(await plays(b, ".them"), "Camera comes back on");
    await press(a, "hand"); await b.page.waitForSelector(".them .vhand:not([hidden])"); await press(a, "react"); await a.page.click('[data-vre="🎉"]'); await b.page.waitForSelector(".vfly"); check(true, "Raised hand and reactions reach the other side");
    await a.page.evaluate(() => { navigator.mediaDevices.getDisplayMedia = async () => { const c = document.createElement("canvas"); c.width = 1280; c.height = 720; const x = c.getContext("2d"); let n = 0; setInterval(() => { x.fillStyle = "#fff"; x.fillRect(0, 0, 1280, 720); x.fillStyle = "#123"; x.font = "60px sans-serif"; x.fillText("Physics notes " + n++, 80, 120); }, 50); return c.captureStream(15); }; });
    await press(a, "share"); check(await plays(b, ".vscr") && await b.page.isVisible(".vscr"), "Screen share shows up big on the other side"); await a.page.waitForTimeout(500); await snap(a, "call-share-laptop"); await snap(b, "call-share-phone");
    await press(a, "share"); await b.page.waitForSelector(".vscr", { state: "hidden" });
    await press(b, "more"); await b.page.waitForSelector(".vmore:not([hidden]) button"); await snap(b, "call-more-phone"); await b.page.click('.vmore [data-vc="small"]'); await goTab(b.page, "today"); await b.page.waitForTimeout(300); await snap(b, "call-small-phone");
    check(await b.page.evaluate(() => vc.live && tab === "today" && document.querySelector("#vcall").offsetWidth < 200), "The call shrinks and the rest of Duo works");
    await a.page.click('.vside [data-vc="chat"]'); await a.page.waitForTimeout(300); await snap(a, "call-chat-laptop"); await a.page.click('.vmini [data-vc="big"]'); await b.page.click('.vmini [data-vc="big"]');
    check(await P.writes(a, ME.uid) === 1 && await P.writes(b, BUD.uid) === 1, "All of that cost one Firebase write each");
    await press(b, "end"); await b.page.waitForSelector(".vover"); await a.page.waitForFunction(() => vc && vc.st === "alone"); await snap(a, "call-alone"); await snap(b, "call-left");
    check(/left the call/.test(await a.page.textContent(".vmsg")), "If one leaves, the other stays in the call");
    await b.page.click('[data-vc="again"]'); await live(a); await live(b); check(await plays(a, ".them") || await b.page.evaluate(() => !vc.cam), "Rejoin gets straight back in, no ringing");
    await press(a, "end"); await b.page.waitForFunction(() => vc && vc.st === "alone"); await press(b, "end"); await a.page.click('[data-vc="home"]');
    check(await a.page.evaluate(() => !vc && !document.getElementById("vcall")), "Leaving closes everything");
    check(!a.errors.length && !b.errors.length, "No script errors " + [...a.errors, ...b.errors].join("\n")); return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await P.done(); }
}
