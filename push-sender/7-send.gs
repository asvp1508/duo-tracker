/* Duo alerts, part 7 of 7: sending the alerts through Firebase Cloud Messaging. */
var FCM = 'https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send';
/* Tries a made-up device: "bad token" means sending is allowed, 401 or 403 means it isn't. */
function fcmCheck_() { return UrlFetchApp.fetch(FCM, req_(FCM, { validate_only: true, message: { token: 'x', data: { a: 'b' } } })).getResponseCode(); }

/* Only data is sent: sw.js on the device decides how to show it. */
function sendAll_(out) {
  var jobs = [];
  out.forEach(function (o) { o.to.tokens.forEach(function (tk) { jobs.push({ o: o, tk: tk }); }); });
  if (!jobs.length) return 0;
  var rs = UrlFetchApp.fetchAll(jobs.map(function (j) {
    var o = j.o;
    return req_(FCM, { message: { token: j.tk.t, data: { title: o.title, body: o.body, tag: o.tag, kind: o.kind, id: String(o.id), tab: o.tab }, webpush: { headers: { Urgency: 'high', TTL: o.kind === 'call' ? '30' : '43200' } } } });
  })), ok = 0;
  rs.forEach(function (r, i) {
    var c = r.getResponseCode();
    if (c === 200) ok++;
    else if (c === 404) forget_(jobs[i].o.to.id, jobs[i].tk);
    else console.log('send failed ' + c + ' ' + r.getContentText().slice(0, 200));
  });
  return ok;
}
/* This device removed Duo or turned alerts off: take it off the list. */
function forget_(id, tk) {
  var f = {}; for (var k in tk) f[k] = typeof tk[k] === 'number' ? { integerValue: String(tk[k]) } : { stringValue: String(tk[k]) };
  try { ask_(API + ':commit', { writes: [{ transform: { document: ROOT + 'people/' + id + '/private/push', fieldTransforms: [{ fieldPath: 'tokens', removeAllFromArray: { values: [{ mapValue: { fields: f } }] } }] } }] }); } catch (e) { console.log(String(e)); }
  CacheService.getScriptCache().remove('people');
}
