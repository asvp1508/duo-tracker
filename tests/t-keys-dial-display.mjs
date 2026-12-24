/* Keyboard shortcuts, sleep dial, display settings and help */
import { openApp, goTab, check } from "./harness.mjs";
const H = 36e5;
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("keys, dial, display, help", async () => {
    const { page, errors, done } = await openApp({ mine: { subjects: [{ id: "s1", name: "Calculus", color: "#4f8cff" }] } });
    await page.keyboard.press("s"); await page.waitForTimeout(150);
    check(await page.evaluate(() => location.hash === "#study"), "Pressing s opens Study");
    await page.keyboard.press("w"); await page.waitForTimeout(150);
    check(Object.values((await state(page)).water).some(n => n === 1), "Pressing w logs a glass of water");
    await page.keyboard.press("?"); check(await page.$("#keysSheet"), "? shows the shortcut list"); await page.keyboard.press("Escape");
    await page.evaluate(() => document.getElementById("keysSheet")?.remove());
    await goTab(page, "sleep"); await page.waitForSelector("#sdial svg");
    const box = await page.$eval('#sdial [data-h="wake"] circle', c => { const r = c.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
    const svg = await page.$eval("#sdial svg", s => { const r = s.getBoundingClientRect(); return [r.x, r.y, r.width]; });
    await page.mouse.move(box[0], box[1]); await page.mouse.down();
    await page.mouse.move(svg[0] + svg[2] * 0.95, svg[1] + svg[2] * 0.5, { steps: 6 }); await page.mouse.up();
    const wake = await page.$eval('#sleepForm input[name="wake"]', i => i.value);
    check(/^0[5-6]:/.test(wake), "Dragging the sun to 3 o'clock on the dial sets wake to about 6 AM (" + wake + ")");
    await page.screenshot({ path: "/tmp/b6-sleep.png" });
    await goTab(page, "settings"); await page.waitForTimeout(150);
    await page.$eval('input[data-disp="z"]', i => { i.value = "120"; i.dispatchEvent(new Event("input", { bubbles: true })); });
    check(await page.evaluate(() => document.body.classList.contains("zoomed") && getComputedStyle(document.documentElement).getPropertyValue("--zoom").trim() === "1.2"), "Text size slider zooms the app");
    await page.click('[data-act="hcToggle"]'); check(await page.evaluate(() => document.body.classList.contains("hc")), "High contrast turns on");
    await page.click('[data-act="newsGo"]'); check(/What's new/.test(await page.textContent("#newsSheet")), "What's new opens from Settings");
    await page.click('#newsSheet [data-x]'); await page.click('[data-act="tourGo"]'); await page.waitForSelector("#tourov .tbox");
    await page.screenshot({ path: "/tmp/b6-tour.png" });
    for (let i = 0; i < 8 && await page.$("#tourov"); i++) await page.click('#tourov .go');
    check(!(await page.$("#tourov")), "The tour steps through to the end");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
