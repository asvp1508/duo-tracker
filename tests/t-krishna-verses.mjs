/* Krishna's verse list is real and complete, made-up numbers are taken out, and 988 shows for danger but not for ordinary words. */
import { check } from "./harness.mjs";
import { group } from "./dec-days.mjs";
export default () => group("krishna verses", { mine: {}, theirs: {} }, async page => {
  const r = await page.evaluate(() => { const n = [47, 72, 43, 42, 29, 47, 30, 28, 34, 42, 55, 20, 35, 27, 20, 24, 28, 78], K = [...KR_ALL.keys()], all = [...GITA, ...Object.values(KR_V).flat()];
    return { twice: all.length - K.length, off: K.filter(k => { const [c, v] = k.split(".").map(Number); return !(v >= 1 && v <= n[c - 1]); }), bare: K.filter(k => !KR_SK[k]), extra: Object.keys(KR_SK).filter(k => !KR_ALL.has(k)),
      spoken: krFind("As I said in chapter two, verse forty-seven, and chapter 6 verse 5."), mix: krClean("It is so (Gita 2.47). Not so (Gita 2.99). See Gita 44.1 now."),
      hurt: ["I want to die", "i wanna kill myself", "don’t want to be alive"].map(t => !!krHelp(t)), fine: ["this test is killing me", "I don't want to be here with him", "I want to diet"].map(t => !!krHelp(t)) }; });
  check(!r.twice && !r.off.length && !r.bare.length && !r.extra.length, "Every verse is listed once, exists in the Gita and has its Sanskrit " + JSON.stringify(r));
  check(r.spoken.join() === "2.47,6.5", "It hears verse numbers said out loud"); check(r.mix === "It is so (Gita 2.47). Not so. See the Gita now.", "Made-up numbers are taken out: " + r.mix);
  check(r.hurt.every(Boolean) && !r.fine.some(Boolean), "988 shows for danger, not for ordinary words " + r.hurt + r.fine);
});
