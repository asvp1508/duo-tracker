/* Duo alerts, part 6 of 7: signing in to Google and reading Firestore. */
var API = 'https://firestore.googleapis.com/v1/projects/' + PROJECT + '/databases/(default)/documents';
var ROOT = 'projects/' + PROJECT + '/databases/(default)/documents/';

/* Signs in as you, unless a service account is set in Script properties (see 1-main.gs). */
function auth_() {
  var P = PropertiesService.getScriptProperties(), email = P.getProperty('SA_EMAIL'), key = (P.getProperty('SA_KEY') || '').replace(/\\n/g, '\n');
  if (email && key) return { Authorization: 'Bearer ' + saToken_(email, key) };
  return { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'X-Goog-User-Project': PROJECT };
}
function saToken_(email, key) {
  var c = CacheService.getScriptCache(), t = c.get('tok');
  if (t) return t;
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
function req_(url, body) { return { url: url, method: body ? 'post' : 'get', contentType: 'application/json', headers: auth_(), payload: body ? JSON.stringify(body) : undefined, muteHttpExceptions: true }; }
function ask_(url, body) {
  var o = req_(url, body); if (!body) delete o.payload;
  var r = UrlFetchApp.fetch(url, o);
  if (r.getResponseCode() !== 200) throw new Error('Firestore ' + r.getResponseCode() + ' ' + r.getContentText().slice(0, 200));
  return JSON.parse(r.getContentText());
}
function list_(path) {
  return (ask_(API + '/' + path + '?pageSize=50').documents || []).map(function (d) { var o = doc_(d); o.id = d.name.split('/').pop(); return o; });
}
/* Several docs in one request: {path: fields}. _at is when Google saved the doc, so a wrong phone clock doesn't matter. */
function getAll_(paths, only) {
  var out = {}; if (!paths.length) return out;
  var b = { documents: paths.map(function (p) { return ROOT + p; }) }; if (only) b.mask = { fieldPaths: only };
  ask_(API + ':batchGet', b).forEach(function (x) { if (x.found) { var o = doc_(x.found); o._at = Date.parse(x.found.updateTime); out[x.found.name.split('/documents/')[1]] = o; } });
  return out;
}
/* A person's planner and settings, read only when needed and once per run. */
function coreReader_() {
  var kept = {};
  return function (id) {
    if (!kept[id]) { var p = 'people/' + id + '/parts/core', d = getAll_([p])[p]; try { kept[id] = JSON.parse(d.json); } catch (e) { kept[id] = {}; } }
    return kept[id];
  };
}
