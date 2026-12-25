/* Steps tests take in the open app: getting past the passcode, going to a tab */
/* First run asks for a passcode; set one so the app opens. */
export async function unlock(page, code = "1234") {
  await page.waitForFunction(() => window.duoLoaded === true, null, { timeout: 15000 }); /* js/load.js has run every file */
  await page.waitForSelector("#rlGate input, #main .card", { timeout: 15000 });
  const gate = await page.$("#rlGate");
  if (!gate) return;
  const ins = await page.$$("#rlGate input[type=password]");
  for (const i of ins) await i.fill(code);
  await page.click("#rlGate button[type=submit], #rlGate form button");
  await page.waitForSelector("#rlGate", { state: "detached", timeout: 10000 });
}

/* Chat opens on its list; tests want the messages unless they pass closed. */
export async function goTab(page, k, closed) {
  await page.evaluate(k => { location.hash = k; }, k);
  await page.evaluate(k => { const b = document.querySelector(`[data-tab="${k}"]`); if (b) b.click(); else window.dispatchEvent(new HashChangeEvent("hashchange")); }, k);
  await page.waitForTimeout(150);
  if (k === "chat" && !closed) { const row = await page.$("[data-act=chatOpen]"); if (row) { await row.click(); await page.waitForTimeout(80); } }
}
