/* Page scanner: the PDF that comes out, its name, sharing it, and closing without losing pages by accident */
import fs from "node:fs";
import { goTab, check } from "./harness.mjs";
import { at, D, group } from "./dec-days.mjs";
import { addPhoto } from "./scan-photo.mjs";
import { CORNERS, SIZES, idle, jpeg, pick, shot } from "./scan-steps.mjs";

export default async function () {
  let fails = 0;
  const mine = { subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }], events: [{ id: "e1", title: "Unit 4: worksheet", type: "assignment", date: D(28), subjectId: "s1", done: false }] };
  for (const [name, viewport] of SIZES)
    fails += await group("scan save " + name, { now: at(24, 13), mine, theirs: {}, viewport }, async page => {
      await addPhoto(page); const writes = () => page.evaluate(() => JSON.stringify(S).length), before = await writes();
      await page.evaluate(() => { navigator.mediaDevices.getUserMedia = async () => { throw new Error("none"); }; });
      await goTab(page, "todo"); await page.click('[data-act="scan"]');
      await pick(page, [await jpeg(page, CORNERS), await jpeg(page, CORNERS, { n: 2 }), await jpeg(page, CORNERS, { n: 3 })]);
      await page.click('.scngrid li:nth-child(1) [data-sc=turn]'); await idle(page);
      await page.selectOption("#scnForm [name=ev]", "e1"); check(await page.inputValue("#scnForm [name=name]") === "Unit 4: worksheet", "Picking the assignment names the file");
      const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#scnForm .go")]); await page.waitForTimeout(300); await shot(page, name + "-done");
      check(dl.suggestedFilename() === "Unit 4 worksheet.pdf", "The PDF downloads under that name");
      const pdf = fs.readFileSync(await dl.path()), s = pdf.toString("latin1");
      check(s.startsWith("%PDF-1.4") && /\/Count 3/.test(s) && s.match(/DCTDecode/g).length === 3 && s.includes("[0 0 792 612]") && s.includes("[0 0 612 792]"), "Three pages, the turned one sideways");
      if (process.env.SHOTS) fs.writeFileSync(`${process.env.SHOTS}/scan-${name}.pdf`, pdf);
      await page.evaluate(() => { const was = window.matchMedia; window.matchMedia = q => q === "(pointer:coarse)" ? { matches: true } : was(q); navigator.canShare = () => true; navigator.share = async o => { window.__shared = o.files[0]; }; SCN.saved = false; scnPaint(); });
      await page.click('[data-sc="share"]'); check(await page.evaluate(() => window.__shared.name + window.__shared.type + SCN.saved) === "Unit 4 worksheet.pdfapplication/pdftrue", "On a phone the share menu gets the PDF");
      await page.click('[data-sc="close"]'); check(!(await page.$("#scan")), "Saved, so it closes without asking");
      check(await writes() === before, "Nothing about the scan is saved to your data");
      await page.click('[data-act="scan"]'); await pick(page, [await jpeg(page, CORNERS)]); await page.keyboard.press("Escape"); check(await page.isVisible(".scnquit"), "Unsaved pages: closing asks first");
      await page.click('[data-sc="quit"]'); check(!(await page.$("#scan")), "Then closes");
    });
  return fails;
}
