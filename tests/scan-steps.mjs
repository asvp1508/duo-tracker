/* Shared steps for the scanner tests */
export const CORNERS = [[.2, .16], [.8, .12], [.88, .86], [.12, .9]];
export const jpeg = async (page, q, o) => Buffer.from(await page.evaluate(([q, o]) => window.__photo(q, o).toDataURL("image/jpeg", .9).split(",")[1], [q, o]), "base64");
/* waits for the scanner to finish what it's doing */
export const idle = async page => { await page.waitForTimeout(60); await page.waitForFunction(() => SCN && !SCN.busy, null, { timeout: 30000 }); };
export const pick = async (page, L) => { await page.setInputFiles("#scnFile", L.map((buffer, i) => ({ name: `p${i}.jpg`, mimeType: "image/jpeg", buffer }))); await idle(page); };
/* how far page i's corners are from where the paper really is */
export const off = (page, i) => page.evaluate(([i, c]) => Math.max(...SCN.pages[i].q.map((p, k) => Math.hypot(p[0] - c[k][0], p[1] - c[k][1]))), [i, CORNERS]);
export const shot = (page, n) => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/scan-${n}.png` }) : null;
export const SIZES = [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]];
/* a pretend camera that shows whatever is on window.__cam */
export const fakeCamera = page => page.evaluate(() => {
  const c = window.__cam = document.createElement("canvas"); c.width = 900; c.height = 1200;
  window.__show = p => c.getContext("2d").drawImage(p, 0, 0);
  navigator.mediaDevices.getUserMedia = async () => { window.__stream = c.captureStream(15); clearInterval(window.__iv); window.__iv = setInterval(() => { const g = c.getContext("2d"); g.fillRect(0, 0, 1, 1); }, 60); return window.__stream; };
});
