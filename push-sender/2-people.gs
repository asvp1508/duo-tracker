/* Duo alerts, part 2 of 7: who to alert, and on which devices. */

var PEOPLE_SEC = 600; // how long the list of people and devices is remembered, to save Firestore reads

/** Everyone who uses Duo, with their devices and alert choices (people/<uid>/private/push). */
function people_() {
  var C = CacheService.getScriptCache(), hit = C.get('people');
  if (hit) return JSON.parse(hit);
  var all = list_('people'), old = {};
  // accounts that moved to a new Gmail: the new one says was=<old id> (or olds={old:new}), so skip the old one
  all.forEach(function (o) { if (typeof o.was === 'string' && o.was !== o.id) old[o.was] = 1; for (var w in o.olds || {}) old[w] = 1; });
  all = all.filter(function (o) { return !old[o.id]; });
  var docs = getAll_(all.map(function (o) { return 'people/' + o.id + '/private/push'; }));
  var L = all.map(function (o) {
    var d = docs['people/' + o.id + '/private/push'] || {};
    return { id: o.id, name: String(o.name || 'Your duo').split(' ')[0], tokens: d.tokens || [], set: d.set || {}, tz: d.tz || 'America/New_York', test: d.test || 0 };
  });
  C.put('people', JSON.stringify(L), PEOPLE_SEC);
  return L;
}
