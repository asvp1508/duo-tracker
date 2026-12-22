/* The lag log: a freeze shows up in the problem report, split into the app's own redraw and everything else. */
import { openApp, check } from "./harness.mjs";
export default async () => {
  const { page, errors, done } = await openApp();
  await page.waitForTimeout(500);
  const rep = await page.evaluate(async () => {
    LAG.length = 0; const sl = ms => new Promise(r => setTimeout(r, ms));
    const s = document.createElement("span"); s.id = "SOME_EXTENSION"; document.body.append(s);
    await new Promise(r => setTimeout(() => { tab = "todo"; render(); const t = performance.now(); while (performance.now() - t < 400); r(); }, 0));
    await sl(600); return bugReport();
  });
  const line = rep.split("\n").find(l => /todo: froze/.test(l)) || "";
  const [, froze, app, code] = (line.match(/froze (\d+) ms · app (\d+) .*code (\d+)/) || []).map(Number);
  check(froze >= 400 && code >= 400, "a 400 ms freeze is in the report: " + line);
  check(app < code - 300, "the app's own redraw is counted apart from the rest");
  check(/Not ours in the page: .*span#SOME_EXTENSION/.test(rep), "elements added by an extension are named");
  const own = rep.match(/Not ours in the page: (.*)/)[1];
  check(own === "span#SOME_EXTENSION", "nothing of the app's own is listed as foreign: " + own);
  check(/App files from: \d/.test(rep), "the report says which version is running");
  check(!errors.length, "no errors " + errors.join(" | "));
  await done();
  return 0;
};
