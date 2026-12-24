/* Shared by the brain check tests: nights, past checks, and a player that taps each sun. */
import { at, D } from "./dec-days.mjs";

export const night = (d, h) => ({ id: "z" + d, date: D(d), bed: "23:00", wake: String(h - 1).padStart(2, "0") + ":00", q: 3 });
export const run = (d, ms, k = "m", h = 9) => ({ d: D(d), at: at(d, h), ms, f: ms - 40, sl: 0, e: 0, n: 10, k });
export const HRS = { 16: 8, 17: 5, 18: 8, 19: 5, 20: 8, 21: 5, 22: 8, 23: 5, 24: 5 };
export const sleep = Object.entries(HRS).map(([d, h]) => night(+d, h));
export const brain = [16, 17, 18, 19, 20, 21, 22, 23].map(d => run(d, HRS[d] < 7 ? 320 : 260));
export const pic = (page, n) => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/${n}.png` }) : null;

/* plays a round cut to its last `keep` ms, tapping each sun `wait` ms after it comes out */
export const play = (page, keep, wait, touch) => page.evaluate(([keep, wait, touch]) => new Promise(ok => {
  brcG.t0 -= 30e3 - keep; let seen = 0;
  const f = () => {
    if (!brcG || brcG.st !== "play") return ok();
    if (brcG.lit && brcG.lit !== seen) { seen = brcG.lit; setTimeout(() => brcG && brcG.el.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, cancelable: true, pointerType: touch ? "touch" : "mouse" })), wait); }
    requestAnimationFrame(f);
  }; f();
}), [keep, wait, touch]);
