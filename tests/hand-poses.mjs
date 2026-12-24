/* Made-up hands for t-hands.mjs, in the shape hcTracker().see() gives: 21 points, x and y measured in picture heights.
   poses: "palm" (open, facing you), "pinch" (thumb and index together), "fist" */
const TIPS = { palm: [[-.09, -.03], [-.055, -.2], [0, -.215], [.045, -.195], [.09, -.16]], fist: [[-.02, -.07], [-.03, -.06], [0, -.06], [.025, -.06], [.045, -.055]] };
TIPS.pinch = [[-.075, -.135], [-.07, -.14], [0, -.12], [.025, -.09], [.045, -.08]];
const BASE = [[-.035, -.02], [-.035, -.1], [0, -.105], [.03, -.1], [.055, -.085]];
export function hand(pose, x, y, size = 1, turn = 0) {
  const P = [[0, 0]];
  BASE.forEach((b, f) => { const t = TIPS[pose][f]; for (let i = 0; i < 4; i++) P.push([b[0] + (t[0] - b[0]) * i / 3, b[1] + (t[1] - b[1]) * i / 3]); });
  const c = Math.cos(turn), s = Math.sin(turn);
  return P.map(([a, b]) => ({ x: x + (a * c - b * s) * size, y: y + .1 + (a * s + b * c) * size }));
}
