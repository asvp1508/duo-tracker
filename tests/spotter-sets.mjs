/* Whole made-up sets for the AI spotter tests, built from the figure in spotter-pose.mjs. Runs in the page. */
import { poseMaker } from "./spotter-pose.mjs";
export const addLifter = async page => { await page.evaluate(poseMaker); await page.evaluate(setMaker); };
function setMaker() {
  /* a set: holds still, then n reps where each value eases from a[key] to b[key] and back over `secs`, 30 pictures a second */
  window.setOf = (rest, top, { n = 5, secs = 2, out = .5, tail = 600 } = {}) => { const F = [], at = k => ({ ...rest, ...Object.fromEntries(Object.keys(top).map(j => [j, (rest[j] ?? 0) + (top[j] - (rest[j] ?? 0)) * k])) });
    for (let i = 0; i < 45; i++) F.push(at(0));
    for (let r = 0; r < n; r++) { const N = Math.round(secs * 30); for (let i = 1; i <= N; i++) { const u = i / N, k = u < out ? u / out : 1 - (u - out) / (1 - out); F.push(at((1 - Math.cos(Math.PI * k)) / 2)); } for (let i = 0; i < 9; i++) F.push(at(0)); }
    for (let i = 0; i < tail / 33; i++) F.push(at(0)); return F; };
  window.runSet = (name, frames) => { const mv = SP_MOVES[name], C = spCounter(mv), says = []; let side = null;
    frames.forEach((o, i) => { const L = pose(o), ms = 1000 + i * 33.3; side = spSide(L, mv, side); if (spMissing(L, mv, side).length) return C.miss(ms); for (const e of C.add(spFeatures(L, 1, side, mv.view), ms)) if (e.k !== "rep" && e.k !== "ready") says.push(e.id || e.k); });
    return { reps: C.reps.length, clean: C.reps.filter(r => !r.slips.length).length, says: [...new Set(says)].join(",") }; };
}
