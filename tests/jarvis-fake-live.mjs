/* A stand-in for Gemini's live line. window.__live = {setups, texts, audio, results, hear(words), talk(words), call(name, args), drop()};
   window.__deaf / __refuse = model names that never hear you / won't open. */
export const fakeLive = page => page.evaluate(() => {
  const L = window.__live = { setups: [], texts: [], audio: 0, results: [], open: 0 }, Real = window.WebSocket;
  const tone = () => { const b = new Uint8Array(4800); for (let i = 0; i < 2400; i++) { const v = Math.sin(i / 8) * 9000 | 0; b[i * 2] = v & 255; b[i * 2 + 1] = v >> 8; } return btoa(String.fromCharCode(...b)); };
  window.WebSocket = class {
    constructor(u) { if (!/generativelanguage/.test(u)) return new Real(u); this.readyState = 1; L.ws = this; L.open++; setTimeout(() => this.onopen(), 5); }
    got(o) { this.onmessage({ data: new TextEncoder().encode(JSON.stringify(o)).buffer }); }
    send(s) { const m = JSON.parse(s), r = m.realtimeInput;
      if (m.setup) { L.setups.push(m.setup); L.model = m.setup.model.slice(7); setTimeout(() => (window.__refuse || []).includes(L.model) ? (this.close(), this.onclose({ code: 1008, reason: "model not found" })) : this.got({ setupComplete: {} }), 5); }
      if (r && r.audio) { L.audio++; L.mime = r.audio.mimeType; } if (r && r.text) { L.texts.push(r.text); if (L.reply) L.talk(L.reply); }
      if (m.toolResponse) L.results.push(m.toolResponse.functionResponses[0].response); }
    close() { if (this.readyState === 1) { this.readyState = 3; L.open--; } }
  };
  L.hear = t => L.ws.got({ serverContent: { inputTranscription: { text: t } } });
  L.talk = t => { L.ws.got({ serverContent: { outputTranscription: { text: t }, modelTurn: { parts: [{ inlineData: { mimeType: "audio/pcm;rate=24000", data: tone() } }] } } }); L.ws.got({ serverContent: { turnComplete: true } }); };
  L.call = (name, args) => { L.ws.got({ toolCall: { functionCalls: [{ id: "c1", name, args }] } }); return L.results.at(-1); };
  L.drop = () => { L.open--; L.ws.readyState = 3; L.ws.onclose({ code: 1011, reason: "" }); };
});
