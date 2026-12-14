/**
 * Axiom level check: lead + analytics receiver (Google Apps Script web app).
 * Setup (5 minutes) is in apps-script/README.md.
 *
 * Receives JSON (sent as text/plain, so no CORS preflight) from the website:
 *   {type:'lead', email, parentName, studentName, year, track, points, band, topics, answers, totalSeconds, campaign, consent}
 *   {type:'event', event, sid, campaign, track, t, ...}
 * Writes to two sheets in the bound spreadsheet ("Leads", "Events"), emails the topic report to the parent,
 * and emails the owner on every lead.
 */
var OWNER_EMAIL = 'REPLACE_WITH_OWNER_EMAIL';      // instant lead notification goes here; parents' replies too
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
  var email = String(d.email || '').trim().toLowerCase();
  if (email.length > 100 || !/^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/.test(email)) return out_('bad email');
  var cache = CacheService.getScriptCache();
  if (cache.get('em' + email)) return out_('duplicate');        // same address twice within 10 min
  cache.put('em' + email, '1', 600);

  var sh = sheet_('Leads', ['Received (UTC)', 'Email', 'Parent name', 'Student', 'School year', 'Track', 'Band', 'Points /40', 'Weak topics', 'Developing topics', 'Total minutes', 'Campaign tag', 'Topic profile (JSON)', 'Per-question (id:ok/skip:sec)', 'Report emailed', 'Status', 'Contacted by', 'Notes']);
  var r = result_(d);
  var weak = Object.keys(r.topics).filter(function (k) { return r.topics[k] === 'needs'; });
  var dev = Object.keys(r.topics).filter(function (k) { return r.topics[k] === 'developing'; });
  var per = (d.answers || []).map(function (a) { return a.id + ':' + (a.skipped ? 'skip' : (a.ok ? 'ok' : 'x')) + ':' + a.sec; }).join(' ');
  var row = [new Date(), email, clean_(d.parentName), clean_(d.studentName), clean_(d.year), clean_(d.track), r.band, r.points,
             weak.join(', '), dev.join(', '), Math.round((Number(d.totalSeconds) || 0) / 6) / 10, clean_(d.campaign), JSON.stringify(r.topics), clean_(per), 'No', 'New', '', ''];
  sh.appendRow(row);

  var ownerSet = OWNER_EMAIL && OWNER_EMAIL.indexOf('REPLACE') < 0;
  var sent = false;
  try {
    var msg = { to: email, name: 'Axiom Centre', subject: 'Your Axiom level check report: ' + r.band + ' (' + r.points + '/40)', body: report_(r), htmlBody: reportHtml_(r) };
    if (ownerSet) msg.replyTo = OWNER_EMAIL;
    MailApp.sendEmail(msg);
    sent = true;
    sh.getRange(sh.getLastRow(), 15).setValue('Yes');
  } catch (err) { console.error('report not sent: ' + err); }

  if (ownerSet) {
    MailApp.sendEmail({
      to: OWNER_EMAIL,
      subject: 'New level-check lead (' + (r.track === 'csca' ? 'CSCA, ' : 'AS/A, ') + r.band + ', ' + r.points + '/40)' + (sent ? '' : ' - REPORT NOT SENT'),
      body: 'Email: ' + email + '\nParent: ' + clean_(d.parentName) + '\nStudent: ' + clean_(d.studentName) + ' (' + clean_(d.year) + ')\n' +
            'Course: ' + COURSES[r.track] + '\n' +
            'Level: ' + r.band + ', ' + r.points + '/40\n' +
            'Needs work: ' + (weak.join(', ') || 'none') + '\nDeveloping: ' + (dev.join(', ') || 'none') + '\n' +
            'Campaign tag: ' + clean_(d.campaign) + '\n\n' +
            (sent ? 'The report was emailed automatically.' : 'The automatic report FAILED (the daily email limit may be used up). Please send it yourself.') +
            ' Full row is in the "Leads" sheet.'
    });
  }
  return out_('ok');
}

/* ---- the parent's report ----
 * Anyone can post to this script, so the email is built only from fixed text below and checked values.
 * Nothing the visitor typed (names etc.) is put into it.
 * Keep TOPICS, BANDS, fees and dates in step with assets/js/app.js and assets/js/config.js. */
var TOPICS = {
  quadratics: { name: 'Quadratics', tip: 'Practise turning a word problem into one quadratic, then find its maximum or minimum from the vertex (complete the square).' },
  logexp:     { name: 'Logarithms and exponentials', tip: 'Practise the laws of logarithms and always check each answer against the original logs: whatever is inside a log must be positive.' },
  functions:  { name: 'Functions', tip: 'Practise composite and inverse functions: work from the inside out, and for a domain look out for square roots and denominators.' },
  coords:     { name: 'Straight lines', tip: 'Practise finding the gradient first, then the equation with y - y1 = m(x - x1). Check by substituting both points.' },
  trig:       { name: 'Trigonometry', tip: 'Practise using sin\u00b2x + cos\u00b2x = 1 to reduce to one trig function, then list every solution in the interval. Use radians for arc and sector problems.' },
  series:     { name: 'Sequences and series', tip: 'Practise the nth-term formula a + (n - 1)d and binomial expansions. Write out the first few terms to check your work.' },
  diff:       { name: 'Differentiation', tip: 'Practise the chain rule and tangents: differentiate, substitute x to get the gradient, then use the point on the curve.' },
  integ:      { name: 'Integration', tip: 'Practise rewriting roots and fractions as powers of x before integrating, then substitute the limits carefully. For area, find where the curves meet first.' },
  cs_alg:    { name: 'Sets and inequalities', tip: 'Practise solving inequalities with a sign chart: find the critical values, then test each interval. Never multiply both sides by an expression whose sign you do not know.' },
  cs_func:   { name: 'Functions and derivatives', tip: 'Practise finding domains, rewriting f(x+1) as f(x) by substitution, and using the derivative to find maximum and minimum values.' },
  cs_trig:   { name: 'Trigonometry', tip: 'Practise the double-angle formulas, check the sign of each ratio from the quadrant, and combine a sin x + b cos x into a single wave to find its range.' },
  cs_seq:    { name: 'Sequences', tip: 'Practise the nth-term and sum formulas for arithmetic and geometric sequences. Find the first term and difference or ratio before anything else.' },
  cs_geo:    { name: 'Geometry', tip: 'Practise completing the square for circles, the distance formula, tangent conditions and lengths inside 3D solids. Draw a sketch first.' },
  cs_cvec:   { name: 'Vectors and complex numbers', tip: 'Practise multiplying complex numbers (remember i times i is -1) and using the dot product: perpendicular vectors have a dot product of zero.' },
  cs_prob:   { name: 'Probability and statistics', tip: 'Practise counting all equally likely outcomes, handling draws without replacement, and working out the mean before the variance.' }
};
var COURSES = { asa: 'AS / A Level, Cambridge 9709', csca: 'CSCA Maths' };
var BANDS = [
  { min: 0,  label: 'Foundation', text: 'Some core topics need rebuilding first. A teacher would start from the basics and move at a steady pace, so nothing is rushed.' },
  { min: 11, label: 'Developing', text: 'Some topics are secure and others need focused work. That is exactly what a targeted plan is for.' },
  { min: 21, label: 'Secure',     text: 'The foundations are in place. There are a few targeted gaps to close, and then the work can move to exam-style problems.' },
  { min: 31, label: 'Advanced',   text: 'Strong across most topics. The focus would be on exam technique, speed and the hardest question types.' }
];
var STATES = { secure: 'Secure', developing: 'Developing', needs: 'Needs work', na: 'Not enough questions' };

function result_(d) {
  var points = Math.max(0, Math.min(40, Math.round(Number(d.points) || 0)));
  var band = BANDS[0];
  BANDS.forEach(function (b) { if (points >= b.min) band = b; });
  var given = d.topics || {}, topics = {};
  var track = d.track === 'csca' ? 'csca' : 'asa';
  Object.keys(TOPICS).forEach(function (k) {
    if ((k.indexOf('cs_') === 0) === (track === 'csca') && STATES.hasOwnProperty(given[k])) topics[k] = given[k];
  });
  return { track: track, points: points, band: band.label, text: band.text, topics: topics };
}

function report_(r) {
  var lines = ['Hello,', '', 'Here is the full report from the Axiom Centre maths level check (' + COURSES[r.track] + ').', '',
               'LEVEL: ' + r.band + ' (' + r.points + ' / 40 points)', r.text, '', 'TOPIC BY TOPIC'];
  Object.keys(r.topics).forEach(function (k) {
    lines.push('- ' + TOPICS[k].name + ': ' + STATES[r.topics[k]]);
    if (r.topics[k] === 'needs') lines.push('  Practise first: ' + TOPICS[k].tip);
  });
  var early = new Date() <= new Date('2026-12-22T23:59:59+08:00');
  lines.push('', 'THE CLASS', 'Classes start 21 December. 3 classes a week, 120 minutes each, groups of 6 to 8, in person in Ulaanbaatar.',
    early ? 'Early-bird fee until 22 December: 250,000 MNT per student, per course, per month (regular 300,000).'
          : 'Fee: 300,000 MNT per student, per course, per month.',
    '', 'Questions? Reply to this email or call 8966 0011.', '',
    'This check gives an indication only. 20 questions cannot predict an exam grade.', '',
    'You are getting this because this address was entered at the end of the level check. If that was not you, ignore this email.');
  return lines.join('\n');
}

/* ---- the designed version of the report (same rules: fixed text and checked values only) ----
 * Email apps ignore most CSS, so this uses tables and inline styles. */
var INK = '#1b1b1b', PAPER = '#efeeea', ORANGE = '#ff8850', MUTED = '#55554f';
var BODY_FONT = "Montserrat,'Helvetica Neue',Arial,sans-serif";
var HEAD_FONT = "'Bebas Neue','Arial Narrow',Impact,sans-serif";

function firstWeeks_(band, focus, track) {
  var csca = track === 'csca';
  var list = focus.map(function (k) { return TOPICS[k].name.toLowerCase(); }).join(', ');
  if (band === 'Foundation') return 'Weeks 1 to 2 rebuild the foundations' + (list ? ' in ' + list : '') + (csca ? ', then work through the rest of the CSCA syllabus at a steady pace.' : ', then move into straight lines, functions and trigonometry at a steady pace.');
  if (band === 'Developing') return 'Weeks 1 to 2 strengthen ' + (list || 'the weaker topics') + (csca ? ', then move through the rest of the CSCA syllabus.' : ', then move into the Pure Mathematics 1 core.');
  if (band === 'Secure') return (list ? 'Weeks 1 to 2 close the gaps in ' + list + ' and start' : 'From week 1 we start') + ' exam-style ' + (csca ? 'CSCA' : 'Pure Mathematics 1') + ' practice.';
  return csca ? 'From week 1: exam-style CSCA problems with timed practice.' : 'From week 1: exam-style Pure Mathematics 1 problems, with extension into Pure Mathematics 3 topics and timed practice.';
}

function reportHtml_(r) {
  function of(state) { return Object.keys(r.topics).filter(function (k) { return r.topics[k] === state; }); }
  var needs = of('needs'), dev = of('developing'), secure = of('secure');
  var focus = needs.concat(dev).slice(0, 3);
  var early = new Date() <= new Date('2026-12-22T23:59:59+08:00');

  function row(inner, bg, pad) {
    return '<tr><td style="background:' + (bg || '#ffffff') + ';padding:' + (pad || '24px 24px 0') + ';font-family:' + BODY_FONT + ';color:' + INK + ';font-size:15px;line-height:1.55">' + inner + '</td></tr>';
  }
  function heading(t) { return '<div style="font-family:' + HEAD_FONT + ';font-size:24px;letter-spacing:1px;margin:0 0 12px">' + t + '</div>'; }
  function card(k, tag, edge, fill) {
    return '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 12px"><tr><td style="border-left:6px solid ' + edge + ';background:' + fill + ';padding:14px 16px;font-family:' + BODY_FONT + ';color:' + INK + '">' +
      '<div style="font-size:11px;font-weight:700;letter-spacing:1px;color:' + MUTED + '">' + tag + '</div>' +
      '<div style="font-size:17px;font-weight:700;margin:2px 0 6px">' + TOPICS[k].name + '</div>' +
      '<div style="font-size:14px;line-height:1.55">' + TOPICS[k].tip + '</div></td></tr></table>';
  }

  var weakBlock = needs.length || dev.length
    ? heading('WHERE TO FOCUS FIRST') +
      needs.map(function (k) { return card(k, 'NEEDS WORK', ORANGE, '#fff1ea'); }).join('') +
      dev.map(function (k) { return card(k, 'DEVELOPING', INK, PAPER); }).join('')
    : heading('WHERE TO GO NEXT') + '<div>No weak topics showed up in this check. The next step is exam-style practice under time pressure.</div>';

  var strongBlock = secure.length
    ? row(heading('ALREADY SECURE') + secure.map(function (k) { return '&#10003; ' + TOPICS[k].name; }).join('<br>'))
    : '';

  var fee = early
    ? '<strong>Early-bird: 250,000 MNT</strong> until 22 December (regular 300,000), per student, per course, per month.'
    : '<strong>300,000 MNT</strong> per student, per course, per month.';

  return '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:0;background:' + PAPER + '">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + PAPER + '"><tr><td align="center" style="padding:20px 10px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:580px">' +
    row('<div style="font-family:' + HEAD_FONT + ';font-size:28px;letter-spacing:3px;color:#ffffff">AXIOM <span style="color:' + ORANGE + '">CENTRE</span></div>' +
        '<div style="color:#cfcfca;font-size:13px;margin-top:2px">Maths level check &middot; ' + COURSES[r.track] + '</div>' +
        '<div style="font-family:' + HEAD_FONT + ';font-size:52px;line-height:1.1;letter-spacing:1px;color:' + ORANGE + ';margin-top:22px">' + r.band.toUpperCase() + '</div>' +
        '<div style="color:#ffffff;font-weight:700">' + r.points + ' / 40 points</div>' +
        '<div style="color:#dddddd;margin-top:10px">' + r.text + '</div>', INK, '26px 24px') +
    row('&nbsp;', ORANGE, '0;height:6px;font-size:0;line-height:0') +
    row(weakBlock) +
    strongBlock +
    row(heading('HOW WE WOULD START AT AXIOM') + '<div>' + firstWeeks_(r.band, focus, r.track) + '</div>' +
        '<div style="margin-top:12px">Small groups of 6 to 8, in person in Ulaanbaatar. 3 classes a week, 120 minutes each. Classes start <strong>21 December</strong>.</div>' +
        '<div style="margin-top:12px">' + fee + '</div>') +
    row('<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto"><tr><td style="background:' + ORANGE + ';border-radius:10px">' +
        '<a href="tel:+97689660011" style="display:inline-block;padding:15px 28px;font-family:' + BODY_FONT + ';font-weight:700;color:' + INK + ';text-decoration:none">Call us: 8966 0011</a></td></tr></table>' +
        '<div style="text-align:center;font-size:14px;margin-top:10px">or just reply to this email with your questions</div>', '#ffffff', '24px') +
    row('<div style="font-size:12px;color:' + MUTED + '">This check gives an indication only. 20 questions cannot predict an exam grade. ' +
        'You are getting this because this address was entered at the end of the level check. If that was not you, ignore this email.</div>', PAPER, '18px 24px') +
    '</table></td></tr></table></body></html>';
}

function handleEvent_(d) {
  if (!rate_('event', EVENT_LIMIT_PER_MIN)) return out_('slow down');
  var allowed = ['page_view', 'start', 'track_chosen', 'q_answered', 'completed', 'email_left', 'messenger_tap', 'call_tap'];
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

/** Run once from the editor to confirm the sheet and email work. Set OWNER_EMAIL first: the sample report is sent there. */
function selfTest() {
  handleLead_({ type: 'lead', email: OWNER_EMAIL, parentName: 'Test Parent', studentName: 'Test', year: 'Grade 11', track: 'asa', points: 24, band: 'Secure', topics: { trig: 'needs', diff: 'developing' }, answers: [{ id: 1, ok: true, skipped: false, sec: 20 }], totalSeconds: 900, campaign: 'selftest', consent: true });
}
