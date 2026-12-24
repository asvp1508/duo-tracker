/* A stand-in for the browser's speech recognition. window.__say(text) speaks, window.__sr is the live one; window.__srFail = an error code
   it should fail with. */
export const fakeMic = page => page.evaluate(() => {
  class SR {
    start() { window.__sr = this; this.live = true; setTimeout(() => { if (!this.live) return; if (window.__srFail) { this.onerror({ error: window.__srFail }); this.end(); } else this.onstart(); }, 10); }
    end() { if (this.live) { this.live = false; this.onend(); } }
    stop() { setTimeout(() => this.end(), 5); }
    abort() { const l = this.live; this.live = false; if (l) setTimeout(() => this.onend(), 5); }
  }
  window.SpeechRecognition = window.webkitSpeechRecognition = SR; voNoSR = false;
  window.__say = (...parts) => { const r = window.__sr; r.onresult({ results: parts.map(t => [{ transcript: t }]) }); if (!r.continuous) r.end(); };
});
export async function say(page, ...parts) { await page.waitForFunction(() => window.__sr && window.__sr.live && VO && VO.on); await page.evaluate(p => window.__say(...p), parts); }
export const withKey = page => page.evaluate(() => { coLoad(); CO_.key = "k-test-123456"; CO_.model = "gemini-3.0-flash"; CO_.models = [CO_.model]; });
export const box = page => page.textContent("#voice .vobody");
