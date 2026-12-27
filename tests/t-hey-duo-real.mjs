/* "Hey Duo" with its real listener and real spoken words through the mic. The engine is too big to install for every pull request, so it only runs
   by hand after changing js/wake or models/wake: npm pack onnxruntime-web@1.31.1, unpack it, then
   WAKE_ENGINE=<that folder>/dist node run.mjs hey-duo-real     (WAKE_WAV=<16 kHz mono wav> to try another voice) */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { check } from "./harness.mjs";
import { at, D, subjects, group } from "./dec-days.mjs";
import { withKey } from "./voice-fake-mic.mjs";
import { fakeVoice } from "./jarvis-fake-voice.mjs";
import { fakeLive } from "./jarvis-fake-live.mjs";

const dir = import.meta.dirname, dist = process.env.WAKE_ENGINE;
const wav = process.env.WAKE_WAV;
/* 8 quiet seconds, the words, then quiet: the browser plays it as the mic, over and over */
function micFile(name) {
  const w = fs.readFileSync(wav || path.join(dir, name + ".wav")).subarray(44), body = Buffer.concat([Buffer.alloc(16000 * 2 * 8), w, Buffer.alloc(16000 * 2 * 10)]);
  const h = Buffer.alloc(44); h.write("RIFF", 0); h.writeUInt32LE(36 + body.length, 4); h.write("WAVEfmt ", 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(16000, 24); h.writeUInt32LE(32000, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(body.length, 40);
  const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "duo-")), "mic.wav"); fs.writeFileSync(f, Buffer.concat([h, body])); return f;
}
export default async function () {
  if (!dist) { console.log("  skipped: WAKE_ENGINE isn't set"); return 0; }
  const L = await Promise.all((wav ? [path.basename(wav)] : ["hey-duo", "hey-krishna", "hey-krishna-indian"]).map(calls)); return L.reduce((a, b) => a + b, 0);
}
async function calls(name) {
  const { chromium } = createRequire(import.meta.url)("playwright"), exe = process.env.CHROMIUM;
  const browser = await chromium.launch({ ...(exe ? { executablePath: exe } : {}), args: ["--use-fake-ui-for-media-stream", "--use-fake-device-for-media-stream", "--use-file-for-fake-audio-capture=" + micFile(name)] });
  return group(name + ", real listener", { browser, now: at(24, 13), mine: { subjects, water: { [D(24)]: 4 } }, theirs: {} }, async page => {
    const L = (f, a) => page.evaluate(f, a); page.setDefaultTimeout(40000);
    await page.route(/cdn\.jsdelivr\.net\/npm\/onnxruntime-web/, r => r.fulfill({ path: path.join(dist, path.basename(new URL(r.request().url()).pathname)), headers: { "access-control-allow-origin": "*" } }));
    await fakeVoice(page); await fakeLive(page); await withKey(page);
    await L(() => { window.__top = 0; const s = hwScore; hwScore = p => { __top = Math.max(__top, p); s(p); }; const send = WebSocket.prototype.send; window.__up = [];
      WebSocket.prototype.send = function (m) { const a = /"data":"([^"]+)"/.exec(m); if (a) __up.push(a[1]); return send.call(this, m); }; hwSet(true); });
    await page.waitForFunction(() => HW.st === "on" && HW.mic); check(true, "The listener downloads and starts");
    await page.waitForFunction(() => JV); check(true, name + ": hears it and opens by itself, no click (sure: " + (await L(() => __top)).toFixed(2) + ")");
    await page.waitForFunction(() => JV && JV.live); await page.waitForTimeout(3000);
    const sent = Buffer.concat((await L(() => __up)).map(b => Buffer.from(b, "base64"))), pcm = new Int16Array(sent.buffer, sent.byteOffset, sent.length >> 1);
    let loud = 0; for (let i = 0; i + 640 <= pcm.length; i += 640) if (pcm.subarray(i, i + 640).some(v => Math.abs(v) > 1500)) loud += .04;
    if (process.env.SHOTS) fs.writeFileSync(process.env.SHOTS + "/" + name + "-sent.pcm", sent);
    check(loud > 1.1, name + ": the talk gets the name and the words after it, " + loud.toFixed(1) + " seconds of speech");
  });
}
