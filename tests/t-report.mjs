/* PDF reports: picking dates and sections, what lands in the file, and that nothing private or a duo's slips in */
import fs from "node:fs";
import { openApp, goTab, check } from "./harness.mjs";
import { reportSeed, day, reflections } from "./report-seed.mjs";

/* The report's text isn't compressed, so the words can be read straight out of the file. */
const words = async page => page.evaluate(async () => {
  const b = new Uint8Array(await (await fetch(document.querySelector("#rpOut a").href)).arrayBuffer());
  let s = ""; for (const x of b) s += String.fromCharCode(x); /* TextDecoder("latin1") would remap 128 to 159 */
  return { s, text: [...s.matchAll(/\(((?:\\.|[^\\)])*)\) Tj/g)].map(m => m[1].replace(/\\(.)/g, "$1")).join("\n"), pages: +s.match(/\/Count (\d+)/)[1], pics: (s.match(/DCTDecode/g) || []).length };
});
const make = async page => { await page.click("#rpOut button.go"); await page.waitForSelector("#rpOut a"); return words(page); };
const pick = (page, from, to) => page.evaluate(([a, b]) => { const f = document.querySelector("#rpSheet form"); f.from.value = a; f.to.value = b; f.dispatchEvent(new Event("change", { bubbles: true })); }, [from, to]);

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("reports", async () => {
    const { page, errors, done } = await openApp({ mine: reportSeed(), theirs: { food: [{ id: "bf", date: day(1), name: "Buddy pancakes", kcal: 500 }] }, extra: reflections("uMe") });
    await goTab(page, "food"); await page.click('[data-act="report"]');
    check((await page.$$eval("#rpSheet [name=sec]:checked", l => l.map(i => i.value).join())) === "food,water", "From Food, only food and water start ticked");
    await pick(page, day(3), day(1));
    const [dl] = await Promise.all([page.waitForEvent("download"), page.click("#rpOut button.go")]);
    check(dl.suggestedFilename() === `duo-report-${day(3)}-to-${day(1)}.pdf`, "The PDF downloads, named after its dates");
    let r = await words(page);
    check(r.s.startsWith("%PDF-1.4") && r.s.endsWith("%%EOF"), "It's a whole PDF file");
    check(["Paneer wrap 1", "Paneer wrap 2", "Paneer wrap 3"].every(x => r.text.includes(x)), "Every meal in the range is there");
    check(!r.text.includes("Paneer wrap 4") && !r.text.includes("Paneer wrap 0"), "Meals on the days just outside the range are not");
    check(r.text.includes("24 g") && r.text.includes("of 8 glasses") && !r.text.includes("Bench"), "Macros and water are in, gym isn't");
    await page.click("#rpSheet [data-x]"); check(!(await page.$("#rpSheet")), "The sheet closes");

    await goTab(page, "stats"); await page.click('[data-act="report"]');
    await page.click("#rpSheet .rprange button:last-child");
    r = await make(page);
    for (const x of ["Bench press", "Calculus", "Chain rule", "Finish lab", "Unit test", "Guitar", "Bus pass", "Basketball", "rested 4/5", "\x93B\x94"]) check(r.text.includes(x), "All sections: has " + x.replace(/[\x80-\x9f]/g, "'"));
    check(r.pages > 5 && r.text.includes("Page " + r.pages + " of " + r.pages), "Long reports run over pages, numbered (" + r.pages + ")");
    check(r.pics > 0 && !r.text.includes("?"), "Emoji and other scripts are drawn as pictures");
    check(!r.text.includes("Buddy pancakes"), "Nothing of the duo's is in it");
    check(!r.text.includes("Secret worry"), "Reflections stay out unless ticked");
    if (process.env.REPORT_OUT) fs.writeFileSync(process.env.REPORT_OUT, Buffer.from(r.s, "latin1"));
    await page.check('#rpSheet [value="reflect"]');
    check(await page.isVisible("#rpSheet .rpwarn"), "Ticking reflections shows a warning");
    r = await make(page); check(r.text.includes("Secret worry"), "Ticked reflections are included");
    await page.click("#rpSheet [data-all]"); if (await page.isEnabled("#rpOut button")) await page.click("#rpSheet [data-all]");
    check(await page.isDisabled("#rpOut button"), "Nothing ticked, no PDF");
    await page.keyboard.press("Escape");
    await page.evaluate(() => { document.getElementById("rpSheet")?.remove(); peek = { id: "uBud", tab: "food" }; tab = "duo"; render(); });
    check(!(await page.$('#main [data-act="report"]')), "No report button on a duo's page");
    check(errors.length === 0, "no script errors " + errors.join("\n"));
    await done();
  });
  return fails;
}
