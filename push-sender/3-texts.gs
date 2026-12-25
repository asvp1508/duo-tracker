/* Duo alerts, part 3 of 7: new texts and missed calls. Every alert is added to `out` as {to: person, title, body, tag, kind, id, tab}. */

function texts_(p, people, docs, core, out) {
  var now = Date.now(), fresh = fresh_(p.id, docs['people/' + p.id + '/parts/chat'], now);
  if (!fresh.length) return;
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
/* Texts not handled yet: sent ones (m) plus "send later" ones (q) whose time has come. A send-later text moves from q to m with
   the same id and time, so handled ids are kept for 10 minutes back, not just the newest time. */
function fresh_(id, chat, now) {
  if (!chat) return [];
  var P = PropertiesService.getScriptProperties(), key = 'chat_' + id, since = Number(P.getProperty('since') || now);
  var was = JSON.parse(P.getProperty(key) || 'null') || { t: since, ids: [] }, got = {}, from = Math.max(since, was.t - 6e5);
  was.ids.forEach(function (i) { got[i] = 1; });
  var L = (chat.m || []).concat((chat.q || []).filter(function (x) { return x && +x.t <= now; })).filter(function (x) {
    if (!x || !(+x.t > from) || got[x.id]) return false;
    return got[x.id] = true;
  }).sort(function (a, b) { return a.t - b.t; });
  // remembered before sending, so a failed send can never repeat itself every 5 minutes
  if (L.length) P.setProperty(key, JSON.stringify({ t: Math.max(was.t, Math.min(now, +L[L.length - 1].t)), ids: was.ids.concat(L.map(function (x) { return x.id; })).slice(-300) }));
  return L;
}
function text_(x) { return x.x ? String(x.x).slice(0, 140) : x.v ? '🎤 Voice note' : x.i ? '📷 Photo' : x.g ? 'GIF' : 'New message'; }

/* Same rule as mgLock() in js/chat/micro-goals.js: chat is locked during a study block with a micro goal. */
var FOCUS_MIN = { pomo: 25, 5217: 52, deep: 90, sprint: 15 };
function locked_(X, now) {
  var g = X.sess && X.sess.mg, t = X.timer;
  if (!X.mgOn || !g || !g.text || g.done || g.off || !t || t.cat !== 'Study' || !(+g.at > 0)) return false;
  var min = t.method === 'custom' ? Math.max(5, Math.min(180, +(X.customM || {}).f || 30)) : FOCUS_MIN[t.method] || 45;
  return now < Math.min(g.at + 72e5, t.start - (t.acc || 0) + (min + 10) * 6e4);
}
