/* Made-up lifters for the AI spotter test: runs in the page. pose(o) gives the 33 points of a stick figure seen from the side
   (or the front with o.front). Angles in degrees: knee, lean (chest forward), elbow, raise (upper arm away from the chest). */
export function poseMaker() {
  const R = Math.PI / 180, go = (p, deg, len) => ({ x: p.x + Math.sin(deg * R) * len, y: p.y - Math.cos(deg * R) * len }); /* 0 = up, 90 = forward */
  window.pose = ({ knee = 175, lean = 3, elbow = 170, raise = 8, x = .5, size = 1, front = false, floor = false, sag = 0, hide = [], lag = 0 }) => {
    const L = [...Array(33)].map(() => ({ x, y: .5, z: 0, visibility: .99 })), put = (i, p, dx = 0) => { L[i] = { x: p.x + dx, y: p.y, z: 0, visibility: .99 }; };
    let ank, kn, hip, sh;
    if (floor) { ank = { x: x - .35, y: .8 }; sh = { x: x + .2, y: .8 - .28 * Math.sin(elbow / 2 * R) }; const m = { x: x - .1, y: ank.y + (sh.y - ank.y) * .45 + sag }; hip = m; kn = spMid(ank, hip); }
    else { const b = 180 - knee; ank = { x, y: .9 }; kn = go(ank, b * .4, .19 * size); hip = go(kn, b * .4 - b, .19 * size); sh = go(hip, lean, .24 * size); }
    const down = floor ? 0 : 180 + lean, arm = (s, el) => { const e = floor ? { x: sh.x - .14 * Math.cos(el / 2 * R), y: (sh.y + .8) / 2 } : go(sh, front ? 180 - s * raise : down - raise, .13 * size);
      const w = floor ? { x: sh.x, y: .8 } : go(e, front ? 180 - s * raise - s * (180 - el) : down - raise - (180 - el), .12 * size); return [e, w]; };
    const wide = front ? .07 : .004;
    for (const [s, o] of [[-1, 0], [1, 1]]) { const [e, w] = arm(front ? s : 1, o ? elbow : elbow - lag); put(11 + o, sh, s * wide); put(13 + o, e, s * wide); put(15 + o, w, s * wide); put(23 + o, hip, s * wide * .7); put(25 + o, kn, s * wide * .7); put(27 + o, ank, s * wide * .7); put(31 + o, { x: ank.x + .05, y: ank.y + .02 }, s * wide * .7); }
    put(0, { x: sh.x + .01, y: sh.y - .08 * size }); for (const i of hide) L[i].visibility = .1;
    return L; };
}
