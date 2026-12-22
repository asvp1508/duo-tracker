/* A stand-in for Google's Gemini API for the coach tests: lists models, streams replies (SSE), and can act out
   errors (st.mode "think" = refuses the thinking setting, "429" = free limit). Returns {bodies, mode}. */
export async function fakeGemini(page, day) {
  const st = { bodies: [], mode: "ok" }, bodies = st.bodies;
    await page.route(/generativelanguage\.googleapis\.com/, async r => {
      const u = r.request().url();
      if (/\/models\?/.test(u)) return r.fulfill({ contentType: "application/json", body: JSON.stringify({ models: [
        { name: "models/gemini-2.5-flash", supportedGenerationMethods: ["generateContent"] }, { name: "models/gemini-3.0-flash", supportedGenerationMethods: ["generateContent"] },
        { name: "models/gemini-3.0-flash-lite", supportedGenerationMethods: ["generateContent"] }, { name: "models/gemini-2.5-flash-image", supportedGenerationMethods: ["generateContent"] },
        { name: "models/text-embedding-004", supportedGenerationMethods: ["embedContent"] }] }) });
      const b = JSON.parse(r.request().postData() || "{}"); bodies.push({ u, b });
      if (st.mode === "think" && b.generationConfig.thinkingConfig) return r.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ error: { message: "Thinking level is not supported for this model." } }) });
      if (st.mode === "429") return r.fulfill({ status: 429, contentType: "application/json", body: "{}" });
      const last = b.contents[b.contents.length - 1].parts[0].text;
      const txt = st.reply ? st.reply(last) : /Log this/.test(last) ? "Got it, logging that.\n```actions\n[{\"type\":\"water\",\"cups\":2},{\"type\":\"todo\",\"text\":\"Review chem notes\",\"due\":\"" + day(1) + "\",\"subject\":\"chemistry\"},{\"type\":\"bogus\"}]\n```"
        : "**Plan:**\n- Chem first, 45 min\n- Then rest";
      const half = Math.ceil(txt.length / 2), chunk = t => "data: " + JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] }) + "\r\n\r\n";
      r.fulfill({ contentType: "text/event-stream", body: chunk(txt.slice(0, half)) + chunk(txt.slice(half)) });
    });
  return st;
}
