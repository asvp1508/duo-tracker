/* Draw in the air with the camera: a pretend hand pinches to draw, moves closer for depth, and spins it */
import { goTab, check } from "./harness.mjs";
import { hand } from "./hand-poses.mjs";
import { openHands } from "./hands-app.mjs";

export default async function () {
  const { page, errors, done, show, wait, start, E } = await openHands();
  /* A slow test machine looks at the camera rarely, so each step waits until the hand was really seen, not for a fixed time. */
  await E(() => { const t = hgTracker; window.__looks = 0; hgTracker = async (...a) => { const r = await t(...a), see = r.see; r.see = v => { window.__looks++; return see(v); }; return r; }; });
  const look = async (n = 1) => { const at = await E(() => window.__looks); await page.waitForFunction(k => window.__looks >= k, at + n); };
  const hold = async (...H) => { await show(...H); await look(4); }, until = f => page.waitForFunction(f, null, { timeout: 8000 }).then(() => true, () => false);
  const move = async (f, n = 8) => { for (let i = 0; i <= n; i++) { await show(...f(i / n)); await look(2); } };
  try {
    await start(); await goTab(page, "chat"); await page.click("[data-act=airOpen]"); await wait(200);
    check(await E(() => !HG), "Opening the drawing screen turns hand control off");
    await page.click("[data-act=airCam]"); await page.waitForFunction(() => AIR.cam && AIR.cam.tr);
    await move(k => [hand("palm", .4 + .2 * k, .5)]);
    check(await until(() => !AIR.lines.length && !AIR.now && !!document.querySelector("#airDots i:not([hidden]):not(.on)")), "An open hand only moves the ring");
    await hold(hand("pinch", .5, .5));
    await move(k => [hand("pinch", .5 + .4 * k, .5 - .1 * k, 1 + .6 * k)], 14); await hold(hand("palm", .9, .4, 1.6)); await until(() => AIR.lines.length === 1);
    check(await E(() => AIR.lines.length === 1 && AIR.lines[0].p.length > 15), "Pinching draws a line and letting go ends it");
    check(await E(() => { const p = AIR.lines[0].p; return p[p.length - 1][2] - p[0][2] > .3; }), "Moving the hand closer brings the light closer");
    await page.screenshot({ path: "/tmp/air-cam.png" });
    await hold(); await wait(700); await look(2);
    /* the curve of a D: the hand tilts, so the fingertips look close to the wrist, and one look is a miss */
    const bent = (x, y) => { const P = hand("pinch", x, y); P[4] = { x: P[0].x + .03, y: P[0].y - .075 }; P[8] = { x: P[0].x + .035, y: P[0].y - .08 }; return P; };
    await hold(hand("pinch", .4, .4)); await move(k => [bent(.4 + .3 * k, .4 + .2 * k)]);
    await show(hand("palm", .7, .6)); await look(1); await move(k => [bent(.7 - .2 * k, .6 + .1 * k)]); await hold(); await wait(900); await look(2);
    check(await until(() => AIR.lines.length === 2), "A tilted hand and one missed look don't break the line");
    await page.click("[data-act=airSpin]"); const yaw = await E(() => AIR.yaw);
    await hold(hand("pinch", .5, .5)); await move(k => [hand("pinch", .5 + .3 * k, .5)]);
    check(await E(() => AIR.lines.length) === 2 && Math.abs(await E(() => AIR.yaw) - yaw) > .2, "In Spin mode a pinch turns it instead");
    await page.click("[data-act=airClose]"); await wait(100);
    check(await E(() => !AIR && window.__closed && !document.querySelector("video")), "Closing turns the camera off");
    check(!errors.length, "no errors" + errors.join("\n"));
    return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
