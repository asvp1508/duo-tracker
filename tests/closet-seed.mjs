/* Drawn "photos" of clothes and helpers for the closet test. The real cut-out tool is blocked in tests, so these also check the
   plain-background way. */
export const PIECES = [["tee", "#2f7d4f"], ["shirt", "#e9e9e6"], ["sweater", "#b4552f"], ["hoodie", "#22304f"], ["jeans", "#3f577e"], ["shorts", "#8a8d92"], ["sneakers", "#202024"], ["sandals", "#7a4e2c"]];

/* one flat piece of clothing on a pale, slightly uneven floor (shoes are two shapes) */
export async function photo(page, kind, color) {
  const b64 = await page.evaluate(([k, c]) => {
    const cv = document.createElement("canvas"); cv.width = 900; cv.height = 1200; const g = cv.getContext("2d");
    const bg = g.createLinearGradient(0, 0, 900, 1200); bg.addColorStop(0, "#cfc3ae"); bg.addColorStop(1, "#c2b59e"); g.fillStyle = bg; g.fillRect(0, 0, 900, 1200); g.fillStyle = c;
    if (/sneakers|sandals/.test(k)) { g.fillRect(150, 300, 520, 200); g.fillRect(250, 640, 520, 200); }
    else if (/jeans|shorts/.test(k)) { const y = k === "jeans" ? 1080 : 700; g.fillRect(290, 150, 320, 160); g.fillRect(290, 300, 135, y - 300); g.fillRect(475, 300, 135, y - 300); }
    else { g.fillRect(280, 260, 340, 640); g.fillRect(140, 270, 160, k === "tee" ? 220 : 560); g.fillRect(600, 270, 160, k === "tee" ? 220 : 560); }
    return cv.toDataURL("image/jpeg", .9).split(",")[1];
  }, [kind, color]);
  return { name: kind + ".jpg", mimeType: "image/jpeg", buffer: Buffer.from(b64, "base64") };
}
export const weather = (page, hi, lo, rain = 5, code = 1) => page.evaluate(([hi, lo, rain, code]) => {
  WX = { t: Date.now(), now: hi, code, hi, lo, rain, u: "°F", tm: { hi: 80, lo: 70, rain: 0, code: 0 } };
  lsSet(".wx.at", { la: 1, lo: 1, f: true }); lsSet(".wx.cache", WX); render();
}, [hi, lo, rain, code]);
/* adds every piece through the real sheet, a photo at a time from one pick */
export async function addAll(page, list) {
  await page.setInputFiles("#clFile", await Promise.all(list.map(([k, c]) => photo(page, k, c))));
  for (let i = 0; i < list.length; i++) {
    await page.waitForFunction(i => CLA && CLA.i === i && !CLA.busy && CLA.mask, i, { timeout: 20000 });
    await page.click(`#clSheet [data-k="${list[i][0]}"]`); await page.click("#clSheet .go");
  }
  await page.waitForSelector("#clSheet", { state: "detached" });
  await page.waitForFunction(() => clItems().every(x => CLP[x.id]));
}
