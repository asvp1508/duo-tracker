// Duo Tracker: Canvas helper. Paste your Canvas Calendar Feed link into FEED.
// For live grades, also paste a Canvas access token into TOKEN. Then Deploy as a Web app.
const FEED = "PASTE_YOUR_CANVAS_FEED_LINK_HERE";
const TOKEN = "PASTE_YOUR_CANVAS_TOKEN_HERE";

function doGet(e) {
  if (e && e.parameter && e.parameter.what === "grades") return grades();
  if (!/^https:\/\/.+\.ics(\?.*)?$/.test(FEED)) return out("ERR: paste your Canvas feed link into FEED and deploy again");
  const r = UrlFetchApp.fetch(FEED, { muteHttpExceptions: true, followRedirects: true });
  if (r.getResponseCode() !== 200) return out("ERR: Canvas answered " + r.getResponseCode());
  return out(r.getContentText());
}

function grades() {
  const host = (FEED.match(/^https:\/\/[^\/]+/) || [])[0];
  if (!host) return out("ERR: paste your Canvas feed link into FEED first (grades use the same Canvas address)");
  if (!TOKEN || TOKEN.indexOf("PASTE") === 0) return out("ERR: no token yet. Paste your Canvas access token into TOKEN and deploy a New version");
  const api = host + "/api/v1", opt = { headers: { Authorization: "Bearer " + TOKEN }, muteHttpExceptions: true };
  const r = UrlFetchApp.fetch(api + "/courses?enrollment_state=active&include[]=total_scores&include[]=current_grading_period_scores&per_page=100", opt);
  if (r.getResponseCode() === 401) return out("ERR: Canvas didn't accept your token. Make a new one and paste it into TOKEN");
  if (r.getResponseCode() !== 200) return out("ERR: Canvas answered " + r.getResponseCode());
  const courses = JSON.parse(r.getContentText()).filter(function (c) { return c && c.name && (c.enrollments || []).some(function (n) { return n.type === "student"; }); });
  const reqs = courses.map(function (c) {
    const n = c.enrollments.filter(function (x) { return x.type === "student"; })[0];
    return { url: api + "/courses/" + c.id + "/assignment_groups?include[]=assignments&include[]=submission&per_page=100" + (n.current_grading_period_id ? "&grading_period_id=" + n.current_grading_period_id : ""), headers: opt.headers, muteHttpExceptions: true };
  });
  const rs = reqs.length ? UrlFetchApp.fetchAll(reqs) : [];
  const list = courses.map(function (c, i) {
    const n = c.enrollments.filter(function (x) { return x.type === "student"; })[0], gp = !!n.current_grading_period_id;
    let groups = null;
    if (rs[i].getResponseCode() === 200) groups = JSON.parse(rs[i].getContentText()).map(function (g) {
      return { id: g.id, name: g.name, weight: g.group_weight || 0, items: (g.assignments || []).filter(function (a) {
        return a.grading_type !== "not_graded" && !a.omit_from_final_grade && !(a.submission && a.submission.excused);
      }).map(function (a) {
        const s = a.submission || {};
        return { id: a.id, name: a.name, max: a.points_possible || 0, score: s.score == null ? null : s.score, due: a.due_at || null, missing: !!s.missing };
      }) };
    });
    return { id: c.id, name: c.name, code: c.course_code || "", weighted: !!c.apply_assignment_group_weights,
      score: gp ? n.current_period_computed_current_score : n.computed_current_score,
      grade: gp ? n.current_period_computed_current_grade : n.computed_current_grade,
      period: gp ? (n.current_grading_period_title || "") : "", groups: groups };
  });
  return ContentService.createTextOutput(JSON.stringify({ v: 1, courses: list })).setMimeType(ContentService.MimeType.JSON);
}

function out(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.TEXT); }
