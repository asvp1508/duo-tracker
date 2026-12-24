/* A stand-in for the browser's voice: window.__said collects what it said, window.__micOn whether the mic was on meanwhile */
export const fakeVoice = page => page.evaluate(() => {
  window.__said = []; window.__micOn = false; window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  const q = []; let on = false; const next = () => { const u = q.shift(); if (!u) { on = false; return; } on = true; setTimeout(() => { u.onstart(); window.__said.push(u.text.trim()); if (window.__sr && window.__sr.live) window.__micOn = true; setTimeout(() => { u.onend(); next(); }, 15); }, 5); };
  Object.defineProperty(window, "speechSynthesis", { configurable: true, value: { getVoices: () => [{ name: "Google UK English Male", lang: "en-GB", voiceURI: "uk" }], cancel() { q.length = 0; }, speak(u) { q.push(u); if (!on) next(); }, addEventListener() {} } });
});
