/* Head control (Dec 24): what counts as a nod, a tilt and a lean */
import { check } from "./harness.mjs";
import { group } from "./dec-days.mjs";

/* plays [ms, pitch, roll] steps at 20 frames a second and gives back what happened */
const play = (page, steps, on = {}) => page.evaluate(([steps, on]) => { const G = nodGestures(), r = { ev: [], down: 0, up: 0 }; let t = 1000, p = -12, q = 2;
  for (const [ms, P, Q] of [[1500, 0, 0], ...steps]) for (let i = 0; i < ms / 50; i++) { t += 50; const go = (a, b) => a + Math.max(-7, Math.min(7, b - a)); p = go(p, P - 12); q = go(q, Q + 2);
    const o = G.add(P === null ? null : { pitch: p, roll: q }, t, on); if (o.ev) r.ev.push(o.ev); if (o.scroll > 0) r.down++; if (o.scroll < 0) r.up++; r.state = o.state; }
  r.ev = r.ev.join(); return r; }, [steps, on]);

async function gestures(page) {
  const C = { cards: true }, F = { cards: true, flipped: true }, still = [800, 0, 0]; let r;
  r = await play(page, [[200, -14, 0], still], C); check(r.ev === "nod" && !r.down && !r.up, "A quick nod is one nod, and doesn't scroll");
  r = await play(page, [[1500, -14, 0], still]); check(!r.ev && r.down > 10 && !r.up, "Tilting down and holding scrolls down, and isn't a nod");
  r = await play(page, [[1500, 14, 0], still]); check(!r.ev && r.up > 10 && !r.down, "Tilting up scrolls up");
  r = await play(page, [[4000, -45, 0], [250, -14, 0], still], C); check(!r.ev && !r.down && !r.up, "Looking at your plate and back does nothing");
  r = await play(page, [[4000, -45, 0], [250, -14, 0], still]); check(!r.ev && !r.down && !r.up, "Same on a page that scrolls");
  r = await play(page, [[2500, 0, 24], still], F); check(r.ev === "right" && !r.down, "Leaning right grades once, however long it's held");
  r = await play(page, [[900, 0, -24], still], F); check(r.ev === "left", "Leaning left is the other grade");
  r = await play(page, [[900, 0, 24], still], C); check(!r.ev, "Leaning does nothing before the answer is showing");
  r = await play(page, [[9000, 3, 1], [9000, -3, -1], [3000, 2, 3]], F); check(!r.ev && !r.down && !r.up, "Small movements do nothing");
  r = await play(page, [[6000, null, 0], [300, 0, 0]]); check(r.state === "learn", "Learns how you sit again after you've been gone");
}

export default () => group("gestures", { mine: {}, theirs: {} }, gestures);
