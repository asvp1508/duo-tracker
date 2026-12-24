/* The Showpiece collection and most of Living worlds were removed (Dec 21). Its row is gone, and anyone still on one of its themes, or on its Surprise me
   pool, carries on with the closest live-rendered theme instead of a broken background. */
import { openApp, goTab, check } from "./harness.mjs";
const OLD = { nebula: "nursery", synth: "lattice", chrome: "mercury", hanami: "cloudsea", storm: "nursery", lanterns: "lotus", eclipse: "horizon", diya: "lotus", gilded: "mandala", goldpool: "liquid", dial: "srigold" };
export default async function run() {
  for (const [old, now] of Object.entries(OLD)) {
    const { page, errors, done } = await openApp({ mine: { theme: old } });
    try {
      await page.waitForTimeout(300);
      const fx = await page.evaluate(() => document.documentElement.dataset.fx);
      check(fx === now && !errors.length, `Someone on "${old}" now sees "${now}" (${fx}) ${errors.join(" | ")}`);
      if (old === "nebula") {
        await goTab(page, "settings");
        const rows = await page.$$eval(".fxh", h => h.map(x => x.firstChild.textContent.trim()));
        check(!rows.some(r => /Showpiece|Living worlds|Elements/.test(r)) && await page.$$eval("[data-act=theme]", b => !b.some(x => x.dataset.id === "nebula")), "No Showpiece or Living worlds row or tiles in Settings (" + rows + ")");
      }
    } finally { await done(); }
  }
  const { page, errors, done } = await openApp({ mine: { theme: "ocean", shuffle: "show" } });
  try {
    await page.waitForTimeout(300);
    const fx = await page.evaluate(() => document.documentElement.dataset.fx);
    check(await page.evaluate(k => THEMES[k]?.row === 4, fx), "The old Showpiece Surprise me pool now picks from Odyssey (" + fx + ")");
    check(!errors.length, "No page errors (" + errors.join(" | ") + ")");
  } finally { await done(); }
}
