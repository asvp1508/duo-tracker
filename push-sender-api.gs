/**
 * Duo Tracker push sender, part 2 of 2 (Google Apps Script): signs in as the service account, reads Firestore and sends the pushes.
 * Goes in the same Apps Script project as push-sender.gs (setup steps are at the top of that file).
 */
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
function send_(tok, to, title, body, tag) {
  var msg = { message: { token: to, webpush: { headers: { Urgency: 'high', TTL: '3600' }, notification: { title: title, body: body, icon: 'https://duo-tracker-5dca7.web.app/icons/icon-192.png', tag: tag, renotify: true }, fcm_options: { link: APP_URL } } } };
  var r = UrlFetchApp.fetch('https://fcm.googleapis.com/v1/projects/' + PROJECT + '/messages:send', { method: 'post', contentType: 'application/json', headers: { Authorization: 'Bearer ' + tok }, payload: JSON.stringify(msg), muteHttpExceptions: true });
  if (r.getResponseCode() !== 200) console.log('push failed ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
}
