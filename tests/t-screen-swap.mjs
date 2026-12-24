/* Screen time swap (Dec 24): set a limit, log finished days, saved minutes move the goal */
import { goTab, check } from "./harness.mjs";
import { at, D, main, shot, group } from "./dec-days.mjs";
import { goals, click, save, scr, cur, sizes } from "./screen-swap-steps.mjs";

export default async function () {
  let fails = 0;
  for (const [name, viewport] of sizes)
    fails += await group("swap " + name, { now: at(24, 13), mine: { goals }, theirs: {}, viewport }, async p => {
      await goTab(p, "today"); check(!(await p.$(".sctoday")), "Today asks nothing until it's set up");
      await goTab(p, "goals"); check(!(await p.isVisible('.scnew')), "New goal boxes stay hidden while an existing goal is picked");
      await p.selectOption('.scset [name="g"]', "new"); await p.evaluate(() => render());
      check(await p.isVisible(".scnew"), "Picking a new goal survives a redraw"); await shot(p, name + "-setup");
      await p.fill('.scset [name="h"]', "2"); await p.fill('.scset [name="m"]', "0"); await click(p, ".scset button.go");
      check((await scr(p)) == null, "A new goal needs a name");
      await p.fill('.scset [name="title"]', "Learn guitar"); await click(p, ".scset button.go");
      check((await scr(p)).limit === 120, "Limit saved");
      await goTab(p, "today"); await shot(p, name + "-today"); await save(p, 0, 45, ".sctoday");
      check(await cur(p, "Learn guitar") === 1.25 && !(await p.$(".sctoday")), "Under by 75 min adds 1.25 hours, and Today stops asking");
      await goTab(p, "goals"); check(await p.inputValue('.sclog [name="d"]') === D(22), "Next up is the latest day still missing");
      await save(p, 3, 0); check(await cur(p, "Learn guitar") === 1.25, "Going over adds nothing and takes nothing");
      await click(p, `[data-act="scDay"][data-id="${D(23)}"]`); await save(p, 1, 30); check(await cur(p, "Learn guitar") === 0.5, "Fixing a day replaces what it added");
      await click(p, "#undo"); check(await cur(p, "Learn guitar") === 1.25, "Undo puts it back");
      check(!(await p.$(`[data-act="scDay"][data-id="${D(24)}"]`)), "Today can't be logged before it's over");
      await p.evaluate(d => FORMS.scLog({ d, h: "0", m: "0" }), D(24)); check(!(await scr(p)).log[D(24)], "Not even through the form");

      await click(p, ".sccard summary"); await p.selectOption('.scset [name="g"]', "g1"); await click(p, ".scset button.go");
      await click(p, `[data-act="scDay"][data-id="${D(20)}"]`); await save(p, 1, 0); await shot(p, name + "-goals");
      check(await cur(p, "Bench 80") === 60 && /1h 00m freed up for this/.test(await main(p)), "A goal in kg isn't changed, it shows the time freed up");
      await click(p, `[data-act="scDay"][data-id="${D(23)}"]`); await click(p, '[data-act="scClear"]'); check(await cur(p, "Learn guitar") === 0, "Clearing a day takes back what it added");
      await click(p, ".sccard summary"); await click(p, '[data-act="scOff"]'); check((await scr(p)).limit === 0 && await p.$(".scset"), "Can be turned off");
    });
  fails += await group("swap on their side", { now: at(24, 13), mine: {}, theirs: { goals, scr: { limit: 60, g: "g1", log: { [D(23)]: { m: 20, l: 60, g: "g1", a: 0 } } } } }, async p => {
    await p.evaluate(() => { ACT.peek(buddyIds()[0]); ACT.peekTab("goals"); }); await p.waitForTimeout(200);
    check(/40m\s*saved in the last 7 days/.test(await main(p)) && !(await p.$(".sclog")) && !(await p.$(".scset")), "Your duo sees the result, not the forms");
  });
  return fails;
}
