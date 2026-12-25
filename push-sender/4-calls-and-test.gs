/* Duo alerts, part 4 of 7: incoming calls and the test button. */

/* A ringing call. The caller's app asks again every 10 seconds while it rings, so the phone keeps ringing too.
   An answer or a decline is written in the other person's own call doc, with the same id. re = rejoining a call, no need to ring. */
function call_(p, people, docs, out) {
  var c = docs['people/' + p.id + '/parts/call'], C = CacheService.getScriptCache();
  if (!c || c.st !== 'ring' || c.re || !c.id || Date.now() - c._at > 6e4 || C.get('ring_' + c.id)) return;
  var a = docs['people/' + c.to + '/parts/call'];
  if (a && a.id === c.id && a.st !== 'ring') return;
  C.put('ring_' + c.id, '1', 7);
  people.forEach(function (q) {
    if (q.id === c.to && q.id !== p.id && q.set.call !== false) out.push({ to: q, title: '📞 ' + p.name + ' is calling', body: 'Tap to open Duo and answer', tag: 'duo-call', kind: 'call', id: c.id, tab: '' });
  });
}

/* "Send a test" in Settings writes the time into your own push doc, so only you can set off your test. */
function tests_(people, out) {
  var P = PropertiesService.getScriptProperties();
  people.forEach(function (q) {
    if (!(q.test > Number(P.getProperty('test_' + q.id) || 0)) || Date.now() - q.test > 3e5) return;
    P.setProperty('test_' + q.id, String(q.test));
    out.push({ to: q, title: 'Duo alerts work', body: 'This is how a text or call will reach you.', tag: 'duo-test', kind: 'test', id: String(q.test), tab: '' });
  });
}
