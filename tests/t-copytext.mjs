/* Copy text off anything: camera or photo in, words lit up, pick some or all, copy (Dec 24) */
import { goTab, check } from "./harness.mjs";
import { at, group } from "./dec-days.mjs";
import { ALL, SIZES, addPage, done, fakeCamera, fakeReader, pickPhoto, shot, spot, text } from "./copytext-steps.mjs";

export default async function () {
  let fails = 0;
  for (const [name, viewport] of SIZES) fails += await group("copy text " + name, { now: at(24, 13), mine: {}, theirs: {}, viewport }, async page => {
    const copied = () => page.evaluate(() => window.__clip);
    await page.evaluate(() => { Object.defineProperty(navigator, "clipboard", { value: { writeText: async t => { window.__clip = t; } } }); });
    await addPage(page); await fakeReader(page); await fakeCamera(page);
    await goTab(page, "study"); if (name === "phone") await page.click('.phtabs button:has-text("Scan")'); await page.click('[data-act="copytext"]');
    await page.waitForSelector(".ctsnap:not([disabled])"); await page.waitForTimeout(400); await shot(page, name + "-camera");
    await page.click(".ctsnap"); await done(page);
    check(await page.evaluate(() => window.__stream.getTracks().every(t => t.readyState === "ended")), "The camera turns off after the photo");
    await pickPhoto(page); await page.waitForTimeout(100); await done(page); await page.waitForTimeout(350);
    check(await text(page) === ALL, "Every word, with paragraphs joined and lists kept: " + JSON.stringify(await text(page))); await shot(page, name + "-all");
    await page.click('[data-ct="copy"]'); check(await copied() === ALL, "Copy all copies it");
    check(/Copied/.test(await page.textContent('[data-ct="copy"]')), "It says so");
    await page.fill("#ctText", "my fix"); await page.click('[data-ct="copy"]'); check(await copied() === "my fix", "A correction is what gets copied");
    let [x, y] = await spot(page, 130, 165); await page.mouse.move(x, y); await page.mouse.down(); [x, y] = await spot(page, 120, 212); await page.mouse.move(x, y, { steps: 5 }); await page.mouse.up();
    check(/^(The )?Revolution began in 1789 and it lasted$/.test(await text(page)), "Dragging picks from one word to another: " + await text(page)); await shot(page, name + "-picked");
    await page.click('[data-ct="copy"]'); check(/lasted$/.test(await copied()), "Only the picked words are copied");
    [x, y] = await spot(page, 800, 1000); await page.mouse.click(x, y); check(await text(page) === "my fix", "Tapping an empty spot goes back to everything, with my fix");
    check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");
    await page.evaluate(() => { window.__empty = 1; }); await pickPhoto(page); await page.waitForSelector("text=No words found"); check(true, "A photo with no words says so");
    await page.evaluate(() => { window.__empty = 0; window.__fail = 1; }); await pickPhoto(page); await page.waitForSelector('[data-ct="again"]'); await page.evaluate(() => { window.__fail = 0; }); await page.click('[data-ct="again"]'); await done(page);
    check(await text(page) === ALL, "Try again works after a problem");
    await page.setInputFiles("#ctFile", { name: "x.jpg", mimeType: "image/jpeg", buffer: Buffer.from("nope") }); await page.waitForSelector("text=Couldn't open that picture"); check(true, "A broken picture says so");
    await page.keyboard.press("Escape"); check(await page.evaluate(() => !CT && !document.getElementById("copytext") && !document.querySelector(".app").inert && window.__read.stopped > 0), "Closing gives everything back");
    await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw Object.assign(new Error(), { name: "NotAllowedError" }); }; }); await page.click('[data-act="copytext"]'); await page.waitForSelector(".ctno");
    check(/camera is blocked/.test(await page.textContent(".ctno")), "A blocked camera explains itself and offers photos"); await shot(page, name + "-blocked");
  });
  return fails;
}
