/**
 * Duo Tracker push sender (Google Apps Script).
 * Every minute it looks for new chat messages in Firestore and sends a push notification to the other person's
 * phones and laptops, so the message rings even when the app is closed.
 *
 * Setup (once):
 * 1. Google Cloud console for project duo-tracker-5dca7 → IAM & Admin → Service accounts → Create service account
 *    "duo-push" with roles "Firebase Cloud Messaging API Admin" and "Cloud Datastore Viewer".
 *    Open it → Keys → Add key → JSON. A file downloads.
 * 2. script.google.com → New project → paste this whole file.
 * 3. Project Settings (gear) → Script properties → add:
 *      SA_EMAIL = the "client_email" value from the JSON file
 *      SA_KEY   = the "private_key" value from the JSON file (the whole thing, from -----BEGIN to END-----)
 * 4. Pick "setup" in the function menu and press Run. Allow the permissions. That's it: it runs every minute.
 * To stop it: run "stop".
 */
var PROJECT = 'duo-tracker-5dca7';
var APP_URL = 'https://duo-tracker-5dca7.web.app/#chat';
var FS = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents/';

function setup() {
  stop();
  ScriptApp.newTrigger('tick').timeBased().everyMinutes(1).create();
  PropertiesService.getScriptProperties().setProperty('since', String(Date.now()));
  tick();
}
function stop() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tick') ScriptApp.deleteTrigger(t); });
}

function token_() {
  var c = CacheService.getScriptCache(), t = c.get('tok');
  if (t) return t;
  var P = PropertiesService.getScriptProperties(), email = P.getProperty('SA_EMAIL'), key = (P.getProperty('SA_KEY') || '').replace(/\\n/g, '\n');
  if (!email || !key) throw new Error('Add SA_EMAIL and SA_KEY in Script properties first.');
  var now = Math.floor(Date.now() / 1000), b64 = function (s) { return Utilities.base64EncodeWebSafe(s).replace(/=+$/, ''); };
  var head = b64(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  var claim = b64(JSON.stringify({ iss: email, scope: 'https://www.googleapis.com/auth/firebase.messaging https://www.googleapis.com/auth/datastore', aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600 }));
  var sig = b64(Utilities.computeRsaSha256Signature(head + '.' + claim, key));
  var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/token', { method: 'post', payload: { grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer', assertion: head + '.' + claim + '.' + sig } });
  t = JSON.parse(r.getContentText()).access_token;
  c.put('tok', t, 3000);
  return t;
}

/* Firestore REST values → plain JS */
function val_(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('nullValue' in v) return null;
  if ('timestampValue' in v) return Date.parse(v.timestampValue);
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(val_);
  if ('mapValue' in v) { var o = {}, f = v.mapValue.fields || {}; for (var k in f) o[k] = val_(f[k]); return o; }
  return null;
}
function doc_(d) { var o = {}, f = d.fields || {}; for (var k in f) o[k] = val_(f[k]); return o; }
function get_(path, tok) {
  var r = UrlFetchApp.fetch(FS + path, { headers: { Authorization: 'Bearer ' + tok }, muteHttpExceptions: true });
  if (r.getResponseCode() === 404) return null;
  if (r.getResponseCode() !== 200) throw new Error('Firestore ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
  return JSON.parse(r.getContentText());
}

function tick() {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(5000)) return;
  try {
    var P = PropertiesService.getScriptProperties(), since = Number(P.getProperty('since') || Date.now()), tok = token_(), newest = since;
    var people = (get_('people?pageSize=50', tok) || {}).documents || [];
    // accounts that moved to a new Gmail: the new account's doc says was=<old id> (or olds={old:new}); skip the old one
    var all = people.map(function (d) { var o = doc_(d); o.id = d.name.split('/').pop(); return o; }), old = {};
    all.forEach(function (o) { if (typeof o.was === 'string' && o.was !== o.id) old[o.was] = 1; if (o.olds) for (var w in o.olds) old[w] = 1; });
    var info = all.filter(function (o) { return !old[o.id]; }).map(function (o) { return { id: o.id, name: o.name || 'Your duo' }; });
    var tokens = {};
    info.forEach(function (p) { var d = get_('people/' + p.id + '/private/push', tok); tokens[p.id] = d ? (doc_(d).tokens || []) : []; });
    info.forEach(function (p) {
      var chat = get_('people/' + p.id + '/parts/chat', tok);
      if (!chat) return;
      var m = (doc_(chat).m || []).filter(function (x) { return x && +x.t > since && !x.s; });
      if (!m.length) return;
      m.forEach(function (x) { if (+x.t > newest) newest = +x.t; });
      var last = m[m.length - 1], body = m.length > 1 ? m.length + ' new messages · ' + text_(last) : text_(last);
      info.forEach(function (q) {
        if (q.id === p.id) return;
        (tokens[q.id] || []).forEach(function (tk) { send_(tok, tk.t, (last.u ? '❗ ' : '') + String(p.name).split(' ')[0], body, 'chat-' + p.id); });
      });
    });
    P.setProperty('since', String(newest));
  } finally { lock.releaseLock(); }
}
function text_(x) { return x.x ? String(x.x).slice(0, 140) : x.v ? '🎤 Voice note' : x.i ? '📷 Photo' : 'New message'; }
function send_(tok, to, title, body, tag) {
  var msg = { message: { token: to, webpush: { headers: { Urgency: 'high', TTL: '3600' }, notification: { title: title, body: body, icon: 'https://duo-tracker-5dca7.web.app/icons/icon-192.png', tag: tag, renotify: true }, fcm_options: { link: APP_URL } } } };
  var r = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + tok }, payload: JSON.stringify(msg), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) console.log('push failed ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
}
