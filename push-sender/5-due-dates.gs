/* Duo alerts, part 5 of 7: due dates. Around 7 AM you hear what's due today, around 5 PM what's due tomorrow, in your
   own time zone. Nothing due means no alert. Reads your planner at most twice a day. */

function dues_(people, core, out) {
  var P = PropertiesService.getScriptProperties(), now = new Date();
  people.forEach(function (q) {
    if (!q.tokens.length || q.set.due === false) return;
    var h = Number(Utilities.formatDate(now, q.tz, 'H')), am = h >= 7 && h < 10, pm = h >= 17 && h < 21;
    if (!am && !pm) return;
    var today = Utilities.formatDate(now, q.tz, 'yyyy-MM-dd'), slot = today + (am ? ' am' : ' pm');
    if (P.getProperty('due_' + q.id) === slot) return;
    P.setProperty('due_' + q.id, slot);
    var L = dueOn_(core(q.id), am ? today : nextDay_(today));
    if (!L.length) return;
    var body = L.slice(0, 3).join(', ') + (L.length > 3 ? ' and ' + (L.length - 3) + ' more' : '');
    out.push({ to: q, title: (L.length > 1 ? L.length + ' things' : 'One thing') + (am ? ' today' : ' tomorrow'), body: body, tag: 'duo-due', kind: 'due', id: slot, tab: 'calendar' });
  });
}
function nextDay_(d) { var x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + 1); return x.toISOString().slice(0, 10); }

/* Calendar items and to-dos for a day, tests first, without the same thing twice. */
function dueOn_(X, day) {
  var seen = {}, L = [];
  var add = function (name, time, test) {
    var k = String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
    if (!k || seen[k]) return;
    seen[k] = 1;
    L.push({ n: (test ? 'Test: ' : '') + String(name).slice(0, 60) + (time ? ' at ' + clock_(time) : ''), r: test ? 0 : 1 });
  };
  (X.events || []).forEach(function (e) { if (e && !e.done && e.date === day) add(e.title, e.time, e.type === 'test'); });
  (X.todos || []).forEach(function (t) { if (t && !t.done && t.due === day) add(t.text); });
  return L.sort(function (a, b) { return a.r - b.r; }).map(function (x) { return x.n; });
}
function clock_(t) { var m = /^(\d\d?):(\d\d)/.exec(t); return m ? (m[1] % 12 || 12) + ':' + m[2] + (m[1] < 12 ? ' AM' : ' PM') : t; }
