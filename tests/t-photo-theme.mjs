/* Theme from a photo (Dec 24): the photo's colours fill the theme editor, and only the three colours are kept */
import { goTab, check } from "./harness.mjs";
import { at, group, shot } from "./dec-days.mjs";

/* Draws a picture in the page and hands it to the file box. PHOTO=<file> swaps in a real photo for screenshots. */
const pick = async (page, draw) => {
  const b64 = await page.evaluate(d => { const c = document.createElement("canvas"); c.width = 900; c.height = 600; const g = c.getContext("2d"); new Function("g", d)(g); return c.toDataURL("image/png").split(",")[1]; }, draw);
  await page.setInputFiles("#ptFile", process.env.PHOTO || { name: "p.png", mimeType: "image/png", buffer: Buffer.from(b64, "base64") });
  await page.waitForSelector(".pt-box");
};
const SUNSET = `const s=g.createLinearGradient(0,0,0,600);s.addColorStop(0,"#3b2a6b");s.addColorStop(.5,"#e8643c");s.addColorStop(.7,"#ffc15e");s.addColorStop(.71,"#1a1830");g.fillStyle=s;g.fillRect(0,0,900,600)`;
const flat = c => `g.fillStyle="${c}";g.fillRect(0,0,900,600)`;

export default async function () {
  let fails = 0;
  for (const [name, viewport] of [["laptop", { width: 1280, height: 860 }], ["phone", { width: 390, height: 844 }]])
    fails += await group("photo theme " + name, { now: at(24, 13), mine: { theme: "ocean" }, theirs: {}, viewport }, async page => {
      const bg = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--bg").trim());
      const info = () => page.evaluate(() => { const d = ui.themeDraft, hue = c => { const [, a, b] = okFrom(...hx(c)); return Math.round((Math.atan2(b, a) * 180 / Math.PI + 360) % 360); };
        return { all: d.bg + d.acc + d.acc2, acc: d.acc, hue: hue(d.acc), n: d.photo.mixes.length, read: Math.min(...d.photo.mixes.map(m => { const t = customTheme(m); return Math.min(contrast(t.ink, t.bg), contrast(t.mute, t.panel2), contrast(t.on, t.red), contrast(t.red, t.panel), contrast(t.blue, t.panel)); })) }; });
      await goTab(page, "settings"); const before = await bg();
      await pick(page, SUNSET); const a = await info();
      check(a.n >= (process.env.PHOTO ? 1 : 3) && await bg() !== before, "The sunset gives a few mixes and shows live");
      if (!process.env.PHOTO) check(a.hue > 25 && a.hue < 95, "Main colour is the sunset's orange (" + a.acc + ")");
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
      check(await page.evaluate(() => !S.customTheme && S.theme === "ocean"), "Nothing is saved while trying it");
      await shot(page, name + "-editor");
      await page.click('[data-act="ptMix"][data-id="1"]'); check((await info()).all !== a.all, "Another mix changes the colours");
      await page.click('[data-act="tmCancel"]'); check(await bg() === before, "Cancel puts the old theme back");
      await pick(page, SUNSET); await page.click('.pt-box [data-act="tmSave"]'); await page.waitForTimeout(150);
      const kept = await page.evaluate(() => [S.theme, Object.keys(S.customTheme).join(), JSON.stringify(S).includes("data:image")]);
      check(kept.join("|") === "custom|bg,acc,acc2|false", "Only three colours are saved, never the photo (" + kept + ")");
      await goTab(page, "today"); await shot(page, name + "-today"); await goTab(page, "settings");
      if (process.env.PHOTO) return;
      for (const c of ["#2456d6", "#0c7a3a", "#ffe94a", "#ff2bd6", "#ffffff", "#000000", "#7d7d7d", "#c9a27e"]) {
        await pick(page, flat(c)); const r = await info();
        check(r.read >= 4, `A plain ${c} photo stays readable (${r.read.toFixed(1)}, ${r.acc})`);
        await page.click('[data-act="tmCancel"]');
      }
      await page.setInputFiles("#ptFile", { name: "x.heic", mimeType: "image/heic", buffer: Buffer.from("nope") });
      await page.waitForFunction(() => /HEIC/.test(document.body.textContent)); check(!(await page.$(".pt-box")), "A photo it can't open says so");
    });
  return fails;
}
