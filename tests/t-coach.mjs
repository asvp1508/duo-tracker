/* AI coach: key setup (fake Google), chat reply, own-data context, action card adds items, errors. */
import { openApp, goTab, check } from "./harness.mjs";
const day = (n = 0) => { const d = new Date(Date.now() - 3 * 36e5); d.setDate(d.getDate() + n); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
export default async function () {
  let fails = 0;
  try {
    const mine = { subjects: [{ id: "s1", name: "Chemistry", color: "#f00" }], events: [{ id: "e1", title: "Chem unit test", date: day(3), type: "test", subjectId: "s1", done: false }],
      sleep: [{ id: "z1", date: day(0), bed: "00:30", wake: "07:00", q: 3 }], todos: [], cards: [] };
    const theirs = { subjects: [], sleep: [{ id: "b1", date: day(0), bed: "23:00", wake: "07:00", q: 4 }], todos: [{ id: "bt", text: "SECRET-BUDDY-TODO", done: false }] };
    const { page, errors, done } = await openApp({ mine, theirs });
    const bodies = []; let mode = "ok";
    await page.route(/generativelanguage\.googleapis\.com/, async r => {
      const u = r.request().url();
      if (/\/models\?/.test(u)) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ models: [
        { name: "models/gemini-2.5-flash", supportedGenerationMethods: ["generateContent"] }, { name: "models/gemini-3.0-flash", supportedGenerationMethods: ["generateContent"] },
        { name: "models/gemini-3.0-flash-lite", supportedGenerationMethods: ["generateContent"] }, { name: "models/gemini-2.5-flash-image", supportedGenerationMethods: ["generateContent"] },
        { name: "models/text-embedding-004", supportedGenerationMethods: ["embedContent"] }] }) });
      const b = JSON.parse(r.request().postData() || "{}"); bodies.push({ u, b });
      if (mode === "429") return r.fulfill({ status: 429, contentType: "application/json", body: "{}" });
      const last = b.contents[b.contents.length - 1].parts[0].text;
      const txt = /Log this/.test(last) ? "Got it, logging that.\n```actions\n[{\"type\":\"water\",\"cups\":2},{\"type\":\"todo\",\"text\":\"Review chem notes\",\"due\":\"" + day(1) + "\",\"subject\":\"chemistry\"},{\"type\":\"bogus\"}]\n```"
        : "**Plan:**\n- Chem first, 45 min\n- Then rest";
      r.fulfill({ contentType: "application/json", body: JSON.stringify({ candidates: [{ content: { parts: [{ text: txt }] } }] }) });
    });
    await goTab(page, "coach"); await page.waitForTimeout(200);
    check(await page.$('form[data-form="coKey"]'), "Coach tab shows the key setup first");
    await page.fill('form[data-form="coKey"] input', "AQ.Ab8RN6Kfake-new_style.key"); await page.click('form[data-form="coKey"] button'); await page.waitForTimeout(400);
    check(await page.$('form[data-form="coSend"]'), "after the key checks out, the chat opens");
    await page.click('[data-act="coChip"]:has-text("Plan my week")'); await page.waitForTimeout(500);
    const t1 = await page.textContent("#coLog");
    check(/Chem first, 45 min/.test(t1), "coach reply shows");
    check(/gemini-3\.0-flash:generateContent/.test(bodies[0].u), "picks the newest non-lite flash model");
    const sys = bodies[0].b.systemInstruction.parts[0].text;
    check(/Chem unit test/.test(sys) && /Chemistry/.test(sys), "context has my own tests and subjects");
    check(!/SECRET-BUDDY-TODO/.test(sys), "context does NOT include my duo's own items");
    check(/"duo":\[\{"name"/.test(sys), "context has duo's shared totals only");
    await page.fill("#coIn", "Log this: 2 cups water and add review chem notes tomorrow"); await page.press("#coIn", "Enter"); await page.waitForTimeout(500);
    check(/Add these\?/.test(await page.textContent("#coLog")) && !/```/.test(await page.textContent("#coLog")), "actions show as a card, raw block hidden");
    check((await page.$$('.coacts li')).length === 2, "unknown action types are dropped");
    await page.click('[data-act="coAdd"]'); await page.waitForTimeout(300);
    const st = await page.evaluate(() => { const X = JSON.parse(localStorage.getItem("duoTracker.v1.uMe")); return { w: Object.values(X.water || {})[0], t: X.todos.find(x => x.text === "Review chem notes") }; });
    check(st.w === 2 && st.t && st.t.subjectId === "s1", "Add puts water + to-do (matched subject) into my data");
    check(/✓ Added/.test(await page.textContent("#coLog")), "card shows Added after");
    mode = "429"; await page.fill("#coIn", "hi"); await page.press("#coIn", "Enter"); await page.waitForTimeout(500);
    check(/free limit/.test(await page.textContent("#coLog")), "429 shows a friendly free-limit message");
    await page.waitForTimeout(1000);
    const priv = await page.evaluate(() => { const d = window.__store.get("people/uMe/private/coach"); return d ? JSON.parse(d.json).length : -1; });
    check(priv >= 4, "chat saved in my private coach doc");
    check(errors.length === 0, "no script errors" + errors.join("\n"));
    await done();
  } catch (e) { fails++; console.log("  " + e.message); }
  return fails;
}
