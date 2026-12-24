/* Shared by the copy text tests: a drawn page of words, a pretend reader, and a pretend camera */
import fs from "node:fs";
export const LINES = [["Chapter 12: The Old Order", 60, 80], ["The Revolution began in 1789 and it", 60, 170], ["lasted for ten years.", 60, 220], ["• Estates-General", 60, 320], ["• Tennis Court Oath", 60, 370]];
export const ALL = "Chapter 12: The Old Order\n\nThe Revolution began in 1789 and it lasted for ten years.\n\n• Estates-General\n• Tennis Court Oath";
/* window.__page(): the words on paper, as a canvas */
export const addPage = page => page.evaluate(L => {
  window.__page = () => { const c = document.createElement("canvas"); c.width = 900; c.height = 1200; const g = c.getContext("2d"); g.fillStyle = "#f3efe4"; g.fillRect(0, 0, 900, 1200); g.fillStyle = "#222"; g.font = "36px serif"; L.forEach(([t, x, y]) => g.fillText(t, x, y)); return c; };
}, LINES);
/* answers like js/copytext/reader/reader.js, with every line's words where they were drawn. */
export const fakeReader = page => page.evaluate(L => {
  window.__read = { photos: 0, stopped: 0 };
  ctReaderStop = () => { window.__read.stopped++; };
  ctReader = async () => window.__w = window.__w || { postMessage(m) {
    window.__read.photos++; const g = document.createElement("canvas").getContext("2d"); g.font = "36px serif"; const say = d => this.onmessage({ data: { id: m.id, ...d } });
    setTimeout(() => { if (window.__fail) return say({ err: "boom" }); if (window.__empty) { say({ found: [], turn: 0 }); return say({ done: 1 }); }
      say({ turn: 0, found: L.map(([t, x, y]) => { const w = g.measureText(t).width; return { q: [[x, y - 34], [x + w, y - 34], [x + w, y + 10], [x, y + 10]], bend: 0 }; }) });
      L.forEach(([t], i) => { const W = g.measureText(t).width; let s = ""; const words = t.split(" ").map(w => { const a = g.measureText(s).width / W; s += w; const b = g.measureText(s).width / W; s += " "; return { t: w, a, b }; }); say({ line: i, words, sure: .97 }); }); say({ done: 1 }); }, 50); } };
}, LINES);
export const jpeg = async page => Buffer.from(await page.evaluate(() => window.__page().toDataURL("image/jpeg", .92).split(",")[1]), "base64");
export const pickPhoto = async page => page.setInputFiles("#ctFile", { name: "p.jpg", mimeType: "image/jpeg", buffer: await jpeg(page) });
export const done = page => page.waitForSelector("#ctText", { timeout: 60000 });
export const text = page => page.inputValue("#ctText");
/* where a spot on the drawn page is on the screen */
export const spot = async (page, x, y) => { const b = await (await page.$("#ctPhoto")).boundingBox(); return [b.x + x / 900 * b.width, b.y + y / 1200 * b.height]; };
export const shot = (page, n) => process.env.SHOTS ? page.screenshot({ path: `${process.env.SHOTS}/copytext-${n}.png` }) : null;
export const SIZES = [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]];
export const fakeCamera = page => page.evaluate(() => {
  const c = document.createElement("canvas"); c.width = 900; c.height = 1200;
  navigator.mediaDevices.getUserMedia = async () => { window.__stream = c.captureStream(15); clearInterval(window.__iv); window.__iv = setInterval(() => c.getContext("2d").drawImage(window.__page(), 0, 0), 80); return window.__stream; };
});
/* the real engine, from a copy of the onnxruntime-web package (COPYTEXT_ENGINE=its dist folder) */
export const realEngine = page => page.route(/cdn\.jsdelivr\.net\/npm\/onnxruntime-web/, r => r.fulfill({ headers: { "access-control-allow-origin": "*" }, body: fs.readFileSync(process.env.COPYTEXT_ENGINE + "/" + r.request().url().split("/").pop()) }));
