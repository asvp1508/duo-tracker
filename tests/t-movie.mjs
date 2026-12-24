/* One second a day (Dec 24): film, keep, a second from a video, the wall, the movie, saving it */
import { goTab, check, ME } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";
const P = `people/${ME.uid}/private/`;
const cloud = (page, id) => page.evaluate(k => { const x = window.__store.get(k); return x ? { ...x, b: x.b ? x.b.toUint8Array().length : 0 } : null; }, P + id);
const film = async (page, name) => {
  await page.waitForSelector(".mv-shut:not([disabled])"); if (name) await shot(page, name + "-camera");
  await page.click(".mv-shut"); await page.waitForSelector(".mv-rev", { timeout: 9000 });
};
/* a 3 second video made in the page: red, then green, then blue */
const video = page => page.evaluate(async () => {
  const c = document.createElement("canvas"); c.width = 320; c.height = 568; const g = c.getContext("2d"), s = c.captureStream(30), r = new MediaRecorder(s), L = [], t0 = performance.now();
  r.ondataavailable = e => L.push(e.data); r.start(); const iv = setInterval(() => { g.fillStyle = ["#f00", "#0f0", "#00f"][Math.min(2, Math.floor((performance.now() - t0) / 1000))]; g.fillRect(0, 0, 320, 568); }, 30);
  await new Promise(k => setTimeout(k, 3000)); r.stop(); await new Promise(k => { r.onstop = k; }); clearInterval(iv);
  let b = ""; new Uint8Array(await new Blob(L).arrayBuffer()).forEach(x => { b += String.fromCharCode(x); }); return btoa(b);
});

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("movie " + name, { now: at(24, 13), viewport }, async page => {
      await goTab(page, "today"); check(/Film today's second/.test(await main(page)), "Today asks for the second"); await shot(page, name + "-today");
      await goTab(page, "movie"); await shot(page, name + "-empty");
      await page.click('[data-act="secFilm"]'); await film(page, name); await shot(page, name + "-review");
      await page.click('[data-mv="again"]'); await film(page); check(!(await cloud(page, "z-c-" + D(24))), "Nothing is saved until it's kept");
      await page.click('[data-mv="keep"]'); await page.waitForSelector(".sect.has"); await page.waitForFunction(() => SEC.m["2026-12-24"].up);
      const c = await cloud(page, "z-c-" + D(24)), i = (await cloud(page, "z-i-2026-12"))[D(24)];
      check(c.b > 1000 && c.b === i.n && c.b < 950e3 && i.th.length < 12e3, `Saved to the account: ${c.b} byte clip, ${i.th.length} byte picture`);
      check(await page.evaluate(() => document.getElementById("mv") === null && !SEC.stream && busyTill === 0), "The camera screen is gone");
      const seen = await page.evaluate(() => new Promise(k => { const L = []; const off = rfCol().onSnapshot(p => { p.docs.forEach(d => L.push(d.id)); off(); k(L); }); }));
      check(!seen.some(x => x.startsWith("z-")), "Listening to the private folder skips the clips");
      const file = { name: "v.webm", mimeType: "video/webm", buffer: Buffer.from(await video(page), "base64") };
      const [pick] = await Promise.all([page.waitForEvent("filechooser"), page.click(`[data-id="${D(22)}"]`)]); await pick.setFiles(file);
      await page.waitForSelector(".mv-pick .mv-go:not([disabled])"); await page.evaluate(() => { const r = document.querySelector("#mv input"); r.value = 1.3; r.dispatchEvent(new Event("input")); });
      await shot(page, name + "-pick"); await page.click(".mv-pick .mv-go"); await page.waitForSelector(".mv-rev", { timeout: 9000 }); await page.click('[data-mv="keep"]');
      await page.waitForFunction(() => secDays().length === 2 && SEC.m["2026-12-22"].up);
      const px = await page.evaluate(async () => { const m = new Image(); m.src = SEC.m["2026-12-22"].th; await m.decode(); const c = document.createElement("canvas"), g = c.getContext("2d"); g.drawImage(m, 0, 0); return [...g.getImageData(20, 20, 1, 1).data]; });
      check(px[1] > 180 && px[0] < 90, "The second I picked is the one that got cut: " + px); await shot(page, name + "-wall");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      check(!/Film today's second/.test(await main(page)), "Today's button goes away once it's filmed");
    });
  return fails;
}
