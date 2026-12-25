/* Duo alerts, part 3 of 7: new texts and missed calls. Every alert is added to `out` as {to: person, title, body, tag, kind, id, tab}. */

function texts_(p, people, docs, core, out) {
  var P = PropertiesService.getScriptProperties(), key = 'chat_' + p.id, last = Number(P.getProperty(key) || P.getProperty('since') || Date.now());
  var chat = docs['people/' + p.id + '/parts/chat'], now = Date.now();
  var fresh = ((chat && chat.m) || []).filter(function (x) { return x && +x.t > last; });
  if (!fresh.length) return;
  // remembered before sending, so a failed send can never repeat itself every 5 minutes
  P.setProperty(key, String(Math.max.apply(null, fresh.map(function (x) { return +x.t; }))));
  fresh = fresh.filter(function (x) { return now - x.t < 6 * 36e5; });
  people.forEach(function (q) {
    if (q.id === p.id || !q.tokens.length) return;
    var mine = docs['people/' + q.id + '/parts/chat'], read = (mine && +mine.read) || 0;
    var L = fresh.filter(function (x) { return +x.t > read; });
    var missed = L.filter(function (x) { return x.s && /missed call/i.test(x.x || ''); }).pop();
    if (missed && q.set.call !== false) out.push({ to: q, title: 'Missed call', body: 'from ' + p.name, tag: 'duo-call', kind: 'chat', id: missed.id, tab: 'chat' });
    L = L.filter(function (x) { return !x.s; });
    if (!L.length || q.set.chat === false) return;
    var X = core(q.id);
    if (X.chatOff) return;
    if (locked_(X, now)) L = L.filter(function (x) { return x.u; });
    if (!L.length) return;
    var x = L[L.length - 1], n = L.length;
    var body = q.set.show ? text_(x) + (n > 1 ? ' (+' + (n - 1) + ' more)' : '') : n > 1 ? n + ' new messages' : 'New message';
    out.push({ to: q, title: (x.u ? '❗ Important from ' : '') + p.name, body: body, tag: 'duo-chat-' + p.id, kind: 'chat', id: x.id, tab: 'chat' });
  });
}
function text_(x) { return x.x ? String(x.x).slice(0, 140) : x.v ? '🎤 Voice note' : x.i ? '📷 Photo' : 'New message'; }

/* Same rule as mgLock() in js/chat/micro-goals.js: chat is locked during a study block with a micro goal. */
var FOCUS_MIN = { pomo: 25, 5217: 52, deep: 90, sprint: 15 };
function locked_(X, now) {
  var g = X.sess && X.sess.mg, t = X.timer;
  if (!X.mgOn || !g || !g.text || g.done || g.off || !t || t.cat !== 'Study' || !(+g.at > 0)) return false;
  var min = t.method === 'custom' ? Math.max(5, Math.min(180, +(X.customM || {}).f || 30)) : FOCUS_MIN[t.method] || 45;
  return now < Math.min(g.at + 72e5, t.start - (t.acc || 0) + (min + 10) * 6e4);
}
