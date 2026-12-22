/* Daily duo question, bucket list and time capsule */
import { openApp, goTab, check, ME } from "./harness.mjs";
const H = 36e5, now = Date.now();
const D = n => { const x = new Date(now - 3 * H + n * 864e5); return x.getFullYear() + "-" + String(x.getMonth() + 1).padStart(2, "0") + "-" + String(x.getDate()).padStart(2, "0"); };
const state = page => page.evaluate(() => (keepLocal(), JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => /^duoTracker\.v1\.[^.]+$/.test(k))))));

export default async function () {
  let fails = 0;
  const run = async (name, fn) => { try { await fn(); } catch (e) { fails++; console.log("  " + name + ": " + e.message); } };

  await run("duo question, bucket list, capsule", async () => {
    const { page, errors, done } = await openApp({ mine: {}, theirs: { dq: { [D(0)]: "Learning to cook biryani" }, bucket: [{ id: "bk1", text: "Sunrise hike", at: now - 864e5 }],
      caps: [{ id: "cp1", to: ME.uid, text: "Hey future us!", open: D(-1), at: now - 30 * 864e5 }, { id: "cp2", to: ME.uid, text: "secret", open: D(40), at: now }] } });
    page.on("dialog", d => d.accept("so worth it"));
    let txt = await page.textContent("#main");
    check(/DUO QUESTION/.test(txt) && !/biryani/.test(txt), "Today shows the question and hides their answer until I answer");
    await page.fill('form[data-form="dq"] input', "Speed cubing"); await page.click('form[data-form="dq"] button'); await page.waitForTimeout(200);
    txt = await page.textContent("#main");
    check(/biryani/.test(txt) && /Speed cubing/.test(txt), "Answering reveals both answers");
    await goTab(page, "duo"); await page.waitForTimeout(200);
    await page.fill('form[data-form="bucket"] input', "Watch a meteor shower"); await page.click('form[data-form="bucket"] button'); await page.waitForTimeout(200);
    check((await page.$$(".bucket li")).length === 2, "Bucket list shows both people's items");
    await page.click('[data-act="bucketDo"][data-id="bk1"]'); await page.waitForTimeout(300);
    const st = await state(page);
    check(st.bucketDid && st.bucketDid.bk1 && st.bucketDid.bk1.note === "so worth it", "Ticking their item is saved on my side with a note");
    txt = await page.textContent(".caps");
    check(/Open it/.test(txt) && /days to go/.test(txt) && !/secret/.test(txt), "Capsules: one ready to open, one still sealed");
    await page.click('[data-act="capOpen"]'); await page.waitForTimeout(200);
    check(/Hey future us!/.test(await page.textContent(".caps")), "Opening shows the letter");
    await page.click('[data-act="capNew"]'); await page.fill('form[data-form="cap"] textarea', "Remember this winter");
    await page.click('form[data-form="cap"] [data-capd]'); await page.click('form[data-form="cap"] button.go'); await page.waitForTimeout(200);
    check((await state(page)).caps.length === 1, "Writing a capsule saves it");
    await page.screenshot({ path: "/tmp/b3-duo.png", fullPage: true });
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  });
  return fails;
}
