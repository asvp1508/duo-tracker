/* For the scanner test: draws a worksheet and "photographs" it, tilted and half in shadow, on a wooden table.
   Runs inside the page (the app's own scnMap does the tilting). window.__photo(corners, options) gives back a canvas. */
export const addPhoto = page => page.evaluate(() => {
  const sheet = n => {
    const c = document.createElement("canvas"); c.width = 850; c.height = 1100; const g = c.getContext("2d");
    g.fillStyle = "#f4f1ea"; g.fillRect(0, 0, 850, 1100); g.fillStyle = "#222"; g.font = "bold 34px serif"; g.fillText("Unit 4 Worksheet, page " + n, 130, 90);
    for (let i = 0; i < 9; i++) { g.fillStyle = "#222"; g.font = "22px serif"; g.fillText(`${i + 1}. Find the derivative of f(x) = ${i + 2}x³ − 4x + ${i}`, 110, 170 + i * 98); g.fillStyle = i % 2 ? "#24408e" : "#55555c"; g.font = "italic 30px cursive"; g.fillText(`f'(x) = ${3 * (i + 2)}x² − 4`, 180, 212 + i * 98); }
    return g.getImageData(0, 0, 850, 1100).data;
  };
  window.__photo = (q, { W = 900, H = 1200, n = 1, bare = false } = {}) => {
    const s = sheet(n), im = new ImageData(W, H), D = im.data, [a, b, c, d, e, f, g, h, k] = scnMap(q.map(p => [p[0] * W, p[1] * H]), 850, 1100);
    const I = [e * k - f * h, c * h - b * k, b * f - c * e, f * g - d * k, a * k - c * g, c * d - a * f, d * h - e * g, b * g - a * h, a * e - b * d];
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const w = I[6] * x + I[7] * y + I[8], u = (I[0] * x + I[1] * y + I[2]) / w, v = (I[3] * x + I[4] * y + I[5]) / w, r = (Math.sin(x * 12.99 + y * 78.23) * 43758.5) % 1 * 8;
      const l = (.95 - .3 * x / W) * (1 - .35 * Math.min(1, Math.max(0, (x + y * .5 - W * .8) / 90)));
      let p = 0, C = null; if (!bare && u >= 0 && v >= 0 && u < 850 && v < 1100) { p = ((v | 0) * 850 + (u | 0)) * 4; C = s; }
      const t = Math.sin(x * .03 + Math.sin(y * .01) * 5) * 14, T = [118 + t, 77 + t, 48 + t];
      for (let j = 0; j < 3; j++) D[i + j] = (C ? C[p + j] : T[j]) * l * [1, .96, .87][j] + r;
      D[i + 3] = 255;
    }
    const o = document.createElement("canvas"); o.width = W; o.height = H; o.getContext("2d").putImageData(im, 0, 0); return o;
  };
});
