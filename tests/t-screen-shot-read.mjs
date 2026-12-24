/* Screen time swap (Dec 24): a screenshot of the screen time page fills the form in */
import { goTab, check } from "./harness.mjs";
import { at, D, shot, group } from "./dec-days.mjs";
import { fakeGemini } from "./coach-fake-gemini.mjs";
import { click, scr, cur, sizes } from "./screen-swap-steps.mjs";
const page2 = { kind: "day", label: "Yesterday", total: 200, apps: [{ name: "Instagram <b>", minutes: 50, scroll: true }, { name: "YouTube", minutes: "30", scroll: true }, { name: "Maps", minutes: 40, scroll: false }] };
const pick = async p => {
  const b64 = await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 1080; c.height = 2400; c.getContext("2d").fillRect(0, 0, 900, 900); return c.toDataURL("image/png").split(",")[1]; });
  await p.setInputFiles("#scFile", { name: "s.png", mimeType: "image/png", buffer: Buffer.from(b64, "base64") });
};

export default async function () {
  let fails = 0;
  const mine = { goals: [{ id: "g2", title: "Learn guitar", cur: 0, target: 20, unit: "hours", due: "" }], scr: { limit: 120, g: "g2", log: {} } };
  for (const [name, viewport] of sizes)
    fails += await group("swap screenshot " + name, { now: at(24, 13), mine, theirs: {}, viewport }, async p => {
      await goTab(p, "goals");
      check(/iPhone Screen Time and Android[^.]*\. The picture goes to Google/.test(await p.textContent(".sclog")), "Says which phones work and that Google reads the picture");
      const fake = await fakeGemini(p, () => D(24)); fake.reply = () => JSON.stringify(page2);
      await click(p, `[data-act="scDay"][data-id="${D(21)}"]`); await pick(p); await p.waitForSelector('.sclog [data-tab="coach"]', { timeout: 9000 });
      check(fake.bodies.length === 0, "Without a key nothing is sent");
      await p.evaluate(() => { CO_.key = "k-test-123456"; CO_.model = "gemini-3.0-flash"; CO_.models = [CO_.model]; });
      await pick(p); await p.waitForSelector(".scapps"); await shot(p, name + "-shot");
      const val = async () => [await p.inputValue('.sclog [name="h"]'), await p.inputValue('.sclog [name="m"]')].join(":");
      check(await val() === "1:20", "Only scrolling apps are counted"); check(!(await p.$(".scapps b")), "App names are shown as plain text");
      await click(p, '.scapps input >> nth=1'); check(await val() === "0:50", "Unticking an app takes its time off");
      await click(p, ".sclog button.go"); const s = await scr(p);
      check(s.log[D(21)].m === 50 && await cur(p, "Learn guitar") === 1.17, "Saves the day from the screenshot");
      check(!JSON.stringify(s).includes("Instagram"), "App names don't sync");
      await click(p, `[data-act="scDay"][data-id="${D(20)}"]`); await pick(p); await p.waitForSelector(".scapps"); check(await val() === "0:50", "It remembers YouTube doesn't count");
      fake.reply = () => JSON.stringify({ ...page2, kind: "range" }); await pick(p); await p.waitForSelector(".sclog .scwarn"); check(true, "A weekly picture gets a warning");
      fake.reply = () => JSON.stringify({ kind: "none", apps: [], total: null }); await pick(p); await p.waitForSelector('[data-act="scRetry"]'); check(true, "A wrong picture says so");
      await click(p, '[data-act="scCancel"]'); 
      check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Fits the screen");

    });
  return fails;
}
