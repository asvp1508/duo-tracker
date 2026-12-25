/**
 * Duo Tracker push sender (Google Apps Script).
 * Every minute it looks for new chat messages in Firestore and sends a push notification to the other person's
 * phones and laptops, so the message rings even when the app is closed.
 *
 * Setup (once):
 * 1. Google Cloud console for project duo-tracker-5dca7 → IAM & Admin → Service accounts → Create service account
 *    "duo-push" with roles "Firebase Cloud Messaging API Admin" and "Cloud Datastore Viewer".
 *    Open it → Keys → Add key → JSON. A file downloads.
 * 2. script.google.com → New project → paste this whole file. Then Files → + → Script, name it
 *    "push-sender-api" and paste push-sender-api.gs into it (sign-in, Firestore reading and sending live there).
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
      // q = messages set to send later: they count once their time comes, and may already have been moved into m
      var c = doc_(chat), seen = {}, now = Date.now(), m = (c.m || []).concat(c.q || []).filter(function (x) {
        if (!x || x.s || seen[x.id] || +x.t <= since || +x.t > now + 60000) return false;
        return (seen[x.id] = true); // a minute of slack: phones' clocks differ a little
      });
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
function text_(x) { return x.x ? String(x.x).slice(0, 140) : x.g ? 'GIF' : x.v ? '🎤 Voice note' : x.i ? '📷 Photo' : 'New message'; }
