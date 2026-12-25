/* Runs push-sender/*.gs in Node with a fake Google: Firestore docs come from `docs` ({path: plain fields}), alerts land in `sent`. */
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
const dir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "push-sender");
const enc = v => v == null ? { nullValue: null } : typeof v === "string" ? { stringValue: v } : typeof v === "boolean" ? { booleanValue: v } : typeof v === "number" ? { integerValue: String(v) }
  : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : { mapValue: { fields: fields(v) } };
const fields = o => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const store = () => { const m = {}; return { m, get: k => m[k] ?? null, getProperty: k => m[k] ?? null, setProperty: (k, v) => { m[k] = v; }, put: (k, v) => { m[k] = v; }, remove: k => { delete m[k]; } }; };

export function sender(docs) {
  const S = { docs, now: Date.parse("2026-12-28T19:00:00Z"), sent: [], commits: [], reads: 0, fcm: () => 200, saved: {}, props: store(), cache: store() };
  const root = "projects/duo-tracker-5dca7/databases/(default)/documents/";
  const wrap = p => ({ name: root + p, fields: fields(S.docs[p]), updateTime: new Date(S.saved[p] ?? S.now).toISOString() });
  const reply = (code, o) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(o) });
  const fetch = (url, o) => {
    const b = o.payload ? JSON.parse(o.payload) : null;
    if (url.endsWith(":send")) { if (b.validate_only) return reply(400, {}); const c = S.fcm(b.message.token); if (c === 200) S.sent.push({ ...b.message.data, token: b.message.token }); return reply(c, {}); }
    if (url.endsWith(":commit")) { S.commits.push(b); return reply(200, {}); }
    if (url.endsWith(":batchGet")) { S.reads += b.documents.length; return reply(200, b.documents.map(n => n.slice(root.length)).map(p => S.docs[p] ? { found: wrap(p) } : { missing: p })); }
    const L = Object.keys(S.docs).filter(p => /^people\/[^/]+$/.test(p)); S.reads += L.length; return reply(200, { documents: L.map(wrap) });
  };
  class D extends Date { constructor(...a) { super(...(a.length ? a : [S.now])); } static now() { return S.now; } }
  const formatDate = (d, tz, f) => { const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23" }).formatToParts(d).map(x => [x.type, x.value])); return f === "H" ? String(+p.hour) : `${p.year}-${p.month}-${p.day}`; };
  const ctx = vm.createContext({ Date: D, console: { log() {} }, Utilities: { formatDate },
    UrlFetchApp: { fetch, fetchAll: L => L.map(r => fetch(r.url, r)) },
    PropertiesService: { getScriptProperties: () => S.props }, CacheService: { getScriptCache: () => S.cache },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    ScriptApp: { getOAuthToken: () => "t", getProjectTriggers: () => [], newTrigger: () => ({ timeBased: () => ({ everyMinutes: () => ({ create() {} }) }) }) },
    ContentService: { MimeType: {}, createTextOutput: t => ({ t, setMimeType() { return this; } }) } });
  vm.runInContext(fs.readdirSync(dir).filter(f => f.endsWith(".gs")).sort().map(f => fs.readFileSync(path.join(dir, f), "utf8")).join("\n"), ctx);
  ctx.setup();
  /* what the app does: open the web address. Returns the alerts that one visit sent. */
  S.tell = kind => { const n = S.sent.length, r = JSON.parse(ctx.doPost({ postData: { contents: kind } }).t); if (!r.ok) throw new Error(r.err); return S.sent.slice(n); };
  S.tick = () => { const n = S.sent.length; ctx.tick(); return S.sent.slice(n); };
  return S;
}
