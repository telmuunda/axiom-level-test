/**
 * Axiom level check: lead + analytics receiver (Google Apps Script web app).
 * Setup (5 minutes) is in apps-script/README.md.
 *
 * Receives JSON (sent as text/plain, so no CORS preflight) from the website:
 *   {type:'lead', phone, parentName, studentName, year, track, points, band, topics, answers, totalSeconds, campaign, consent}
 *   {type:'event', event, sid, campaign, track, t, ...}
 * Writes to two sheets in the bound spreadsheet ("Leads", "Events") and emails the owner on every lead.
 */
var OWNER_EMAIL = 'REPLACE_WITH_OWNER_EMAIL';      // instant lead notification goes here
var MAX_BODY = 8000;                                 // bytes; larger posts are ignored
var LEAD_LIMIT_PER_MIN = 20;                         // global brake against form spam
var EVENT_LIMIT_PER_MIN = 300;

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) || '';
    if (raw.length > MAX_BODY) return out_('too big');
    var d = JSON.parse(raw);
    if (d.type === 'lead') return handleLead_(d);
    if (d.type === 'event') return handleEvent_(d);
    return out_('ignored');
  } catch (err) { return out_('error'); }
}
function doGet() { return out_('axiom level check receiver is running'); }

function handleLead_(d) {
  if (!rate_('lead', LEAD_LIMIT_PER_MIN)) return out_('slow down');
  var phone = String(d.phone || '');
  if (!/^\+976\d{8}$/.test(phone)) return out_('bad phone');
  var cache = CacheService.getScriptCache();
  if (cache.get('ph' + phone)) return out_('duplicate');        // same number twice within 10 min
  cache.put('ph' + phone, '1', 600);

  var sh = sheet_('Leads', ['Received (UTC)', 'Phone', 'Parent name', 'Student', 'School year', 'Track', 'Band', 'Points /40', 'Weak topics', 'Developing topics', 'Total minutes', 'Campaign tag', 'Topic profile (JSON)', 'Per-question (id:ok/skip:sec)', 'Status', 'Contacted by', 'Notes']);
  var topics = d.topics || {}, weak = [], dev = [];
  Object.keys(topics).forEach(function (k) { if (topics[k] === 'needs') weak.push(k); if (topics[k] === 'developing') dev.push(k); });
  var per = (d.answers || []).map(function (a) { return a.id + ':' + (a.skipped ? 'skip' : (a.ok ? 'ok' : 'x')) + ':' + a.sec; }).join(' ');
  var row = [new Date(), phone, clean_(d.parentName), clean_(d.studentName), clean_(d.year), clean_(d.track), clean_(d.band), Number(d.points) || 0,
             weak.join(', '), dev.join(', '), Math.round((Number(d.totalSeconds) || 0) / 6) / 10, clean_(d.campaign), JSON.stringify(topics), per, 'New', '', ''];
  sh.appendRow(row);

  if (OWNER_EMAIL && OWNER_EMAIL.indexOf('REPLACE') < 0) {
    MailApp.sendEmail({
      to: OWNER_EMAIL,
      subject: 'New level-check lead: ' + phone + ' (' + clean_(d.band) + ', ' + (Number(d.points) || 0) + '/40)',
      body: 'Parent phone: ' + phone + '\nParent: ' + clean_(d.parentName) + '\nStudent: ' + clean_(d.studentName) + ' (' + clean_(d.year) + ')\n' +
            'Track: ' + clean_(d.track) + '\nLevel: ' + clean_(d.band) + ', ' + (Number(d.points) || 0) + '/40\n' +
            'Needs work: ' + (weak.join(', ') || 'none') + '\nDeveloping: ' + (dev.join(', ') || 'none') + '\n' +
            'Campaign tag: ' + clean_(d.campaign) + '\n\nReply within 24 hours. Full row is in the "Leads" sheet.'
    });
  }
  return out_('ok');
}

function handleEvent_(d) {
  if (!rate_('event', EVENT_LIMIT_PER_MIN)) return out_('slow down');
  var allowed = ['page_view', 'start', 'track_chosen', 'q_answered', 'completed', 'phone_left', 'messenger_tap', 'call_tap'];
  if (allowed.indexOf(d.event) < 0) return out_('ignored');
  var sh = sheet_('Events', ['Received (UTC)', 'Event', 'Session', 'Campaign tag', 'Track', 'Detail']);
  var detail = {};
  ['qid', 'n', 'ok', 'skipped', 'ms', 'points', 'band', 'seconds', 'chosen'].forEach(function (k) { if (d[k] !== undefined) detail[k] = d[k]; });
  sh.appendRow([new Date(), d.event, clean_(d.sid), clean_(d.campaign), clean_(d.track), JSON.stringify(detail)]);
  return out_('ok');
}

/* ---- helpers ---- */
function sheet_(name, header) {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), sh = ss.getSheetByName(name);
  if (!sh) { sh = ss.insertSheet(name); sh.appendRow(header); sh.setFrozenRows(1); sh.getRange(1, 1, 1, header.length).setFontWeight('bold'); }
  return sh;
}
function clean_(v) { return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').slice(0, 120).replace(/^[=+\-@]/, "'$&"); }  // neutralise spreadsheet formulas
function rate_(key, limit) {
  var c = CacheService.getScriptCache(), k = 'rate_' + key + '_' + Math.floor(Date.now() / 60000), n = Number(c.get(k) || 0);
  if (n >= limit) return false; c.put(k, String(n + 1), 120); return true;
}
function out_(msg) { return ContentService.createTextOutput(msg); }

/** Run once from the editor to confirm the sheet and email work. */
function selfTest() {
  handleLead_({ type: 'lead', phone: '+97699112233', parentName: 'Test Parent', studentName: 'Test', year: 'Grade 11', track: 'asa', points: 24, band: 'Secure', topics: { trig: 'needs', diff: 'developing' }, answers: [{ id: 1, ok: true, skipped: false, sec: 20 }], totalSeconds: 900, campaign: 'selftest', consent: true });
}
