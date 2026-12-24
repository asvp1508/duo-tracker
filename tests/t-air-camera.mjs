/* Draw in the air with the camera: a pretend hand pinches to draw, moves closer for depth, and two hands spin it */
import { goTab, check } from "./harness.mjs";
import { hand } from "./hand-poses.mjs";
import { openHands } from "./hands-app.mjs";

export default async function () {
  const { page, errors, done, show, wait, move, start, E } = await openHands();
  try {
    await start(); await goTab(page, "chat"); await page.click("[data-act=airOpen]"); await wait(200);
    check(await E(() => !HG), "Opening the drawing screen turns hand control off");
    await page.click("[data-act=airCam]"); await page.waitForFunction(() => AIR.cam && AIR.cam.tr);
    await move(k => [hand("palm", .4 + .2 * k, .5)]);
    check(await E(() => !AIR.lines.length && !AIR.now && !!document.querySelector("#airDots i:not([hidden]):not(.on)")), "An open hand only moves the ring");
    await show(hand("pinch", .5, .5)); await wait(250);
    await move(k => [hand("pinch", .5 + .4 * k, .5 - .1 * k, 1 + .6 * k)], 14); await show(hand("palm", .9, .4, 1.6)); await wait(250);
    check(await E(() => AIR.lines.length === 1 && AIR.lines[0].p.length > 15), "Pinching draws a line and letting go ends it");
    check(await E(() => { const p = AIR.lines[0].p; return p[p.length - 1][2] - p[0][2] > .3; }), "Moving the hand closer brings the light closer");
    await page.screenshot({ path: "/tmp/air-cam.png" });
    await show(); await wait(700);
    const yaw = await E(() => AIR.yaw);
    await move(k => [hand("pinch", .4 + .25 * k, .5), hand("pinch", .8 + .25 * k, .5)], 12); await wait(150);
    check(await E(() => AIR.lines.length) === 1 && Math.abs(await E(() => AIR.yaw) - yaw) > .2, "Two pinching hands spin it");
    await page.click("[data-act=airClose]"); await wait(100);
    check(await E(() => !AIR && window.__closed && !document.querySelector("video")), "Closing turns the camera off");
    check(!errors.length, "no errors" + errors.join("\n"));
    return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
