/* Control Duo: pinching panels, zooming, and turning the galaxy */
import { goTab, check } from "./harness.mjs";
import { hand } from "./hand-poses.mjs";
import { openHands } from "./hands-app.mjs";

export default async function () {
  const { page, errors, done, show, wait, move, gone, start, E } = await openHands();
  try {
    await start();
    await goTab(page, "settings");
    const spot = await E(() => { const r = document.querySelector("#main .hgcard").getBoundingClientRect(); const as = HG.as; return { x: ((r.left + r.width / 2) / innerWidth - .5) / 1.34 * as + .5 * as, y: ((r.top + 60) / innerHeight - .5) / 1.34 + .5 }; });
    const px = spot.x + .0725, py = spot.y + .0375; /* where the wrist goes so the fingertips land on the card */
    await show(hand("pinch", px, py)); await wait(300);
    check(await E(() => !!HGF), "Pinching a panel picks it up");
    await move(k => [hand("pinch", px + .1 * k, py + .15 * k)]); await wait(200);
    check(await E(() => HGF.x > 40 && HGF.y > 60), "It follows the hand");
    await move(k => [hand("pinch", px + .1, py + .15, 1 - .4 * k)]); await wait(300);
    check(await E(() => HGF.k < .9), "Moving the hand away shrinks it (closer grows it)");
    await show(hand("palm", px + .1, py + .15)); await wait(300);
    check(await E(() => HGF && !HGF.hands.size), "Letting go leaves it floating");
    await page.keyboard.press("Escape"); await wait(400);
    check(await E(() => !HGF && !document.querySelector(".hgfloat,.hggone")), "Esc puts it back");
    await gone();

    await E(() => { galaxyOpen(); window.__t = [0, 1]; const g = document.getElementById("galaxy").hgSpin, a = g.turn, z = g.zoom; g.turn = (x, y) => { __t[0] += x; a(x, y); }; g.zoom = k => { __t[1] *= k; z(k); }; });
    await move(k => [hand("palm", .7, .5, 1, .9 * k)], 10); await wait(200);
    check(await E(() => __t[0] > 100), "Turning the hand spins the galaxy");
    await gone();
    await move(k => [hand("pinch", .5 - .1 * k, .5), hand("pinch", .9 + .1 * k, .5)], 10); await wait(200);
    check(await E(() => __t[1] > 1.2), "Two pinching hands moving apart zoom it");
    await gone();
    check(!errors.length, "no errors" + errors.join("\n"));
    return 0;
  } catch (e) { console.log("  " + (e.stack || e.message)); return 1; } finally { await done(); }
}
