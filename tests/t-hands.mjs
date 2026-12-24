/* Control Duo: on and off, swipes, and the palm that pauses the timer */
import { goTab, check } from "./harness.mjs";
import { hand } from "./hand-poses.mjs";
import { openHands } from "./hands-app.mjs";

export default async function () {
  const { page, errors, done, show, wait, move, gone, E } = await openHands();
  try {
    await goTab(page, "settings");
    check(await page.isVisible(".hgcard"), "Settings has the Control Duo card");
    await page.click('[data-act="hgToggle"]');
    await page.waitForFunction(() => HG && HG.tr && HG.st);
    check(await page.isVisible(".hgbar"), "Turning it on shows the bar");

    await goTab(page, "study");
    const order = await E(() => [...document.querySelectorAll("#tabs [data-tab]")].filter(b => b.getClientRects().length).map(b => b.dataset.tab));
    const at = order.indexOf("study");
    await show(hand("palm", 1, .5)); await wait(300);
    await move(k => [hand("palm", 1 - .65 * k, .5)], 6);
    check(await E(() => tab) === order[(at + 1) % order.length], "Swiping left goes to the next tab");
    await wait(300); await move(k => [hand("palm", .35 + .65 * k, .5)], 6);
    check(await E(() => tab) === order[(at + 1) % order.length], "The hand coming straight back doesn't undo it");
    await gone();
    await move(k => [hand("fist", 1 - .65 * k, .5)], 6);
    check(await E(() => tab) === order[(at + 1) % order.length], "Waving a fist past does nothing");
    await gone();

    await E(() => { startTimer("Study", S.subjects[0] && S.subjects[0].id); });
    await show(hand("palm", .7, .5)); await wait(1600);
    check(await E(() => !!S.paused && !S.timer), "An open palm pauses the timer");
    await wait(1300);
    check(await E(() => !!S.paused), "Holding it there doesn't start it again");
    await show(); await wait(330); await show(hand("palm", .7, .5)); await wait(1500);
    check(await E(() => !!S.paused), "Losing sight of the hand for a moment doesn't either");
    await gone(); await show(hand("palm", .7, .5)); await wait(1600);
    check(await E(() => !!S.timer && !S.paused), "A second palm carries on");
    await gone(); await E(() => endSession()); await E(() => document.querySelectorAll(".sheet").forEach(s => s.remove())); await wait(500);
    await E(() => document.querySelectorAll(".sheet").forEach(s => s.remove()));

    await E(() => { window.__track = HG.st.getVideoTracks()[0]; });
    await page.click('[data-act="hgOff"]');
    check(await E(() => !HG && __closed && __track.readyState === "ended" && !document.getElementById("hgUI")), "Turning it off switches the camera off");
    await E(() => { navigator.mediaDevices.getUserMedia = async () => { throw new DOMException("no", "NotAllowedError"); }; });
    await goTab(page, "today"); await page.keyboard.press("h"); await wait(300);
    check(await E(() => !HG && /blocked/.test(document.getElementById("toastMsg").textContent)), "A blocked camera says so");
    check(!errors.length, "no errors" + errors.join("\n"));
    return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
