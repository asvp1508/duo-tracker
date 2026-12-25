/**
 * Duo alerts: makes phones and laptops ring for texts, calls and due dates while Duo is closed.
 * One Google Apps Script made of the seven files in push-sender/. The app joins them for you:
 * Settings → Notifications when the app is closed → Copy script. The setup steps are on that card.
 *
 * How it runs:
 * - The moment someone texts or calls, their app opens this script's web address (doPost), which checks
 *   Firestore and sends the alerts. What the app sends is only a hint to look: nothing in it is trusted.
 * - A timer also checks every 5 minutes, for texts whose hint got lost and for due dates.
 *
 * It signs in as you, the owner of the Firebase project, so there is no key to keep safe. If "setup" says your
 * sign-in was refused, make a service account with the roles "Firebase Cloud Messaging API Admin" and
 * "Cloud Datastore User", and put its client_email and private_key in this project's Script properties as
 * SA_EMAIL and SA_KEY. Never put that key in the code or in a chat.
 */
var PROJECT = 'duo-tracker-5dca7';

/** Run this once. The log says whether everything works. */
function setup() {
  stop();
  var P = PropertiesService.getScriptProperties();
  P.setProperty('since', String(Date.now()));
  CacheService.getScriptCache().remove('people');
  var n = people_().length;
  console.log('Reading Duo works: found ' + n + ' people.');
  var code = fcmCheck_();
  if (code === 401 || code === 403) throw new Error('Google refused to send alerts (' + code + '). Tell Claude this message.');
  console.log('Sending alerts works.');
  ScriptApp.newTrigger('tick').timeBased().everyMinutes(5).create();
  console.log('ALL GOOD. Next: Deploy → New deployment → Web app.');
}
/** Run this to switch the timer off. */
function stop() {
  ScriptApp.getProjectTriggers().forEach(function (t) { if (t.getHandlerFunction() === 'tick') ScriptApp.deleteTrigger(t); });
}

function tick() { check_('timer'); }
function doGet() { return ContentService.createTextOutput('Duo alerts is running.'); }
function doPost(e) {
  var out;
  try { out = { ok: true, sent: check_(String(e && e.postData && e.postData.contents || '').slice(0, 10)) }; }
  catch (err) { out = { ok: false, err: String(err && err.message || err).slice(0, 200) }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

/** Looks for anything new and sends it. Returns how many alerts went out. */
function check_(kind) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) return 0;
  try {
    if (kind === 'test' || kind === 'set') CacheService.getScriptCache().remove('people');
    var people = people_();
    if (!people.some(function (p) { return p.tokens.length; })) return 0;
    var out = [], core = coreReader_();
    if (kind === 'test') tests_(people, out);
    if (kind === 'timer') dues_(people, core, out);
    var paths = [];
    people.forEach(function (p) { paths.push('people/' + p.id + '/parts/chat', 'people/' + p.id + '/parts/call'); });
    var docs = getAll_(paths, ['m', 'q', 'read', 'id', 'to', 'st', 're']);
    people.forEach(function (p) {
      texts_(p, people, docs, core, out);
      call_(p, people, docs, out);
    });
    return sendAll_(out);
  } finally { lock.releaseLock(); }
}
