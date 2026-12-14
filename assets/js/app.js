/* Axiom level check: single-file app, no framework. ES2017, no optional chaining (Facebook in-app browsers). */
(function () {
  'use strict';
  var C = window.AXIOM;
  var KEY = 'axiom-lt-v1', OUTBOX = 'axiom-lt-outbox';
  var TEST_LEN = 20;

  var TOPICS = {
    quadratics: { name: 'Quadratics', tip: 'Practise turning a word problem into one quadratic, then find its maximum or minimum from the vertex (complete the square).' },
    logexp:     { name: 'Logarithms and exponentials', tip: 'Practise the laws of logarithms and always check each answer against the original logs: whatever is inside a log must be positive.' },
    functions:  { name: 'Functions', tip: 'Practise composite and inverse functions: work from the inside out, and for a domain look out for square roots and denominators.' },
    coords:     { name: 'Straight lines', tip: 'Practise finding the gradient first, then the equation with y - y1 = m(x - x1). Check by substituting both points.' },
    trig:       { name: 'Trigonometry', tip: 'Practise using sin²x + cos²x = 1 to reduce to one trig function, then list every solution in the interval. Use radians for arc and sector problems.' },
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
  // single-question topics are rated together with their syllabus module
  var TOPIC_GROUP = { cs_stat: 'cs_prob', cs_calc: 'cs_func' };
  var topicKey = function (t) { return TOPIC_GROUP[t] || t; };
  var TRACKS = {
    asa:  { file: 'data/questions.json',      tag: 'AS / A LEVEL MATHS', course: 'AS / A Level Maths (Cambridge 9709)', short: 'AS / A Level Maths' },
    csca: { file: 'data/questions-csca.json', tag: 'CSCA MATHS',         course: 'CSCA Maths',                          short: 'CSCA Maths' }
  };
  function trackKey() { return state.track === 'csca' ? 'csca' : 'asa'; }
  var BAND_TEXT = {
    Foundation: { head: 'A clear starting point: we build the core first.', body: 'Some core topics need rebuilding first. A teacher would start from the basics and move at a steady pace, so nothing is rushed.' },
    Developing: { head: 'A solid base with room to grow.', body: 'Some topics are secure and others need focused work. That is exactly what a targeted plan is for.' },
    Secure:     { head: 'Ready for the course.', body: 'The foundations are in place. There are a few targeted gaps to close, and then the work can move to exam-style problems.' },
    Advanced:   { head: 'Ready for exam-level problems from week one.', body: 'Strong across most topics. The focus would be on exam technique, speed and the hardest question types.' }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  /* ---------- tiny SHA-256 (works without a secure context) ---------- */
  function sha256(str) {
    var K = [], H = [1779033703, 3144134277, 1013904242, 2773480762, 1359893119, 2600822924, 528734635, 1541459225];
    var p = 2, n = 0;
    while (n < 64) { var isP = true; for (var d = 2; d * d <= p; d++) if (p % d === 0) { isP = false; break; } if (isP) { K[n++] = ((Math.pow(p, 1 / 3) % 1) * 4294967296) | 0; } p++; }
    var bytes = unescape(encodeURIComponent(str)), l = bytes.length, w = [], i, j;
    for (i = 0; i < l; i++) w[i >> 2] |= bytes.charCodeAt(i) << (24 - 8 * (i % 4));
    w[l >> 2] |= 0x80 << (24 - 8 * (l % 4));
    w[(((l + 8) >> 6) << 4) + 15] = l * 8;
    for (i = 0; i < w.length; i++) if (w[i] === undefined) w[i] = 0;
    var rr = function (v, a) { return (v >>> a) | (v << (32 - a)); };
    for (j = 0; j < w.length; j += 16) {
      var W = w.slice(j, j + 16), a = H.slice(0);
      for (i = 16; i < 64; i++) {
        var s0 = rr(W[i - 15], 7) ^ rr(W[i - 15], 18) ^ (W[i - 15] >>> 3), s1 = rr(W[i - 2], 17) ^ rr(W[i - 2], 19) ^ (W[i - 2] >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      for (i = 0; i < 64; i++) {
        var S1 = rr(a[4], 6) ^ rr(a[4], 11) ^ rr(a[4], 25), ch = (a[4] & a[5]) ^ (~a[4] & a[6]);
        var t1 = (a[7] + S1 + ch + K[i] + (W[i] | 0)) | 0, S0 = rr(a[0], 2) ^ rr(a[0], 13) ^ rr(a[0], 22), mj = (a[0] & a[1]) ^ (a[0] & a[2]) ^ (a[1] & a[2]);
        var t2 = (S0 + mj) | 0; a = [(t1 + t2) | 0, a[0], a[1], a[2], (a[3] + t1) | 0, a[4], a[5], a[6]];
      }
      for (i = 0; i < 8; i++) H[i] = (H[i] + a[i]) | 0;
    }
    return H.map(function (h) { return ('00000000' + (h >>> 0).toString(16)).slice(-8); }).join('');
  }

  /* ---------- storage ---------- */
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function blank() { return { v: 1, stage: 'intro', track: null, year: null, name: '', order: null, answers: {}, idx: 0, elapsedMs: 0, route: null, leadSent: false, sid: Math.random().toString(36).slice(2, 10) }; }
  var state = lsGet(KEY) || blank();
  if (state.v !== 1) state = blank();
  function save() { lsSet(KEY, state); }

  var params = new URLSearchParams(location.search);
  var campaign = (params.get('c') || params.get('utm_campaign') || params.get('tag') || state.campaign || '').slice(0, 60).replace(/[^\w\-.]/g, '');
  state.campaign = campaign;

  /* ---------- analytics + lead delivery (no personal data in events) ---------- */
  function post(payload) {
    if (!C.LEAD_ENDPOINT) { queue(payload); return; }
    try {
      fetch(C.LEAD_ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
        .catch(function () { queue(payload); });
    } catch (e) { queue(payload); }
  }
  function queue(p) { var q = lsGet(OUTBOX) || []; q.push(p); if (q.length > 200) q.shift(); lsSet(OUTBOX, q); }
  function flush() {
    if (!C.LEAD_ENDPOINT) return;
    var q = lsGet(OUTBOX) || []; if (!q.length) return;
    lsSet(OUTBOX, []); q.forEach(post);
  }
  function ev(name, extra) {
    var p = { type: 'event', event: name, sid: state.sid, campaign: campaign, track: state.track || '', t: new Date().toISOString() };
    if (extra) for (var k in extra) p[k] = extra[k];
    post(p);
  }
  window.addEventListener('online', flush);

  /* ---------- data ---------- */
  var banks = {}, bank = null, byId = {};
  function loadBank() {
    var key = trackKey();
    function use(d) { if (key === trackKey()) bank = d; return d; }
    if (banks[key]) return Promise.resolve(use(banks[key]));
    return fetch(TRACKS[key].file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      banks[key] = d; d.questions.forEach(function (q) { byId[q.id] = q; }); if (key === 'asa') renderCredits(d); return use(d);
    });
  }
  var katexP = null;
  function loadKatex() {
    if (window.katex) return Promise.resolve();
    if (katexP) return katexP;
    katexP = new Promise(function (res, rej) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'assets/vendor/katex/katex.min.css'; document.head.appendChild(l);
      var s = document.createElement('script'); s.src = 'assets/vendor/katex/katex.min.js'; s.onload = res; s.onerror = function () { katexP = null; rej(); }; document.head.appendChild(s);
    });
    return katexP;
  }
  function tex(t) { return window.katex ? window.katex.renderToString(t, { throwOnError: false }) : esc(t); }
  function fmt(s) {
    return s.split(/(\$[^$]+\$)/).map(function (p) {
      if (p.length > 2 && p.charAt(0) === '$') return tex(p.slice(1, -1));
      return esc(p).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    }).join('');
  }

  /* ---------- views ---------- */
  var VIEWS = ['intro', 'track', 'about', 'test', 'result'], cur = 'intro';
  function show(name) {
    cur = name;
    VIEWS.forEach(function (v) { var el = $('#view-' + v); el.hidden = v !== name; el.classList.toggle('active', v === name); });
    $('#topbarTag').textContent = name === 'intro' || name === 'track' ? 'LEVEL CHECK' : TRACKS[trackKey()].tag;
    window.scrollTo(0, 0);
    var h = $('#view-' + name + ' h1, #view-' + name + ' h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function go(stage) { state.stage = stage; save(); show(stage); }

  /* ---------- toast ---------- */
  var toastT; function toast(msg) { var t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 4200); }

  /* ---------- CTAs (one primary: Messenger; one secondary: call) ---------- */
  var lastSummary = '';
  function ctaHtml() {
    return '<button type="button" class="btn btn-primary btn-xl" data-act="messenger">Message us on Messenger</button>' +
      '<a class="btn btn-dark btn-xl" data-act="call" href="tel:' + C.PHONES[0].tel + '">Call ' + C.PHONES[0].label + '</a>';
  }
  function wireCtas() {
    $$('[data-cta]').forEach(function (el) { el.innerHTML = ctaHtml(); });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-act],[data-ev]') : null; if (!a) return;
    var act = a.getAttribute('data-act') || a.getAttribute('data-ev');
    if (act === 'call' || act === 'call_tap') { ev('call_tap'); return; }
    if (act === 'messenger') {
      ev('messenger_tap', { band: state.band || '' });
      var msg = lastSummary || 'Hello Axiom Centre! I would like to ask about the maths classes.';
      try { if (navigator.clipboard) navigator.clipboard.writeText(msg); } catch (x) {}
      if (/REPLACE_WITH/.test(C.MESSENGER_URL)) { toast('Messenger link is not set up yet. Set MESSENGER_URL in assets/js/config.js.'); return; }
      toast('Message copied. Paste it in Messenger if the chat opens empty.');
      var ref = 'lc_' + String(state.band || 'x').toLowerCase() + '_' + (state.track || 'x') + (campaign ? '_' + campaign : '');
      setTimeout(function () { location.href = C.MESSENGER_URL + (C.MESSENGER_URL.indexOf('?') > -1 ? '&' : '?') + 'ref=' + encodeURIComponent(ref); }, 700);
    }
  });

  /* ---------- flow: start / track / about ---------- */
  function begin() {
    ev('start');
    Promise.all([loadBank(), loadKatex()]).then(function () { go('track'); }).catch(function () { toast('Could not load the test. Please check your connection and try again.'); });
  }
  $('#startBtn').addEventListener('click', begin);
  $('#startBtn2').addEventListener('click', begin);

  $$('#view-track .choice').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('#view-track .choice').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      var t = b.getAttribute('data-track'); state.track = t; save(); ev('track_chosen', { chosen: t });
      loadBank().then(function () { go('about'); }).catch(function () { toast('Could not load the test. Please check your connection and try again.'); });
    });
  });

  var yearSel = null;
  function checkAbout() { $('#beginTest').disabled = !yearSel; }
  $$('#yearChips .chip').forEach(function (b) {
    b.addEventListener('click', function () {
      yearSel = b.getAttribute('data-year');
      $$('#yearChips .chip').forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
      checkAbout();
    });
  });
  $('#aboutForm').addEventListener('submit', function (e) {
    e.preventDefault(); if (!yearSel) return;
    state.year = yearSel; state.name = $('#studentName').value.trim().slice(0, 40);
    state.order = bank.questions.filter(function (q) { return q.tier === 'core'; }).map(function (q) { return q.id; }).sort(function (a, b) { return a - b; });
    state.answers = {}; state.idx = 0; state.elapsedMs = 0; state.route = null; state.leadSent = false;
    go('test'); startTest();
  });

  /* ---------- test engine ---------- */
  var tickStart = 0, timerI = null, shownAt = 0;
  function activeMs() { return state.elapsedMs + (tickStart ? Date.now() - tickStart : 0); }
  function fmtTime(ms) { var s = Math.floor(ms / 1000), m = Math.floor(s / 60); s = s % 60; return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
  function startClock() {
    if (!tickStart) tickStart = Date.now();
    clearInterval(timerI); timerI = setInterval(function () { $('#timer').textContent = fmtTime(activeMs()); }, 1000);
  }
  function pauseClock() { if (tickStart) { state.elapsedMs += Date.now() - tickStart; tickStart = 0; } clearInterval(timerI); save(); }
  document.addEventListener('visibilitychange', function () {
    if (cur !== 'test') return;
    if (document.hidden) { addQMs(); pauseClock(); } else { startClock(); shownAt = Date.now(); }
  });
  function addQMs() { var id = state.order[state.idx], a = state.answers[id]; if (a && shownAt) { a.ms = (a.ms || 0) + (Date.now() - shownAt); shownAt = Date.now(); } }

  function startTest() { startClock(); renderQ(); }

  function parseNum(s) {
    s = String(s).replace(/−/g, '-').replace(/\s+/g, '');
    if (/^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, ''); else s = s.replace(',', '.');
    var m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    var v = m ? parseFloat(m[1]) / parseFloat(m[2]) : (/^-?\d*\.?\d+$/.test(s) ? parseFloat(s) : NaN);
    return v;
  }
  function isCorrect(q, a) {
    var canon = q.kind === 'num' ? String(Math.round(parseNum(a) * 1e6) / 1e6) : String(a);
    return sha256(bank.pepper + '|' + q.id + '|' + canon) === q.h;
  }
  function sourceLine(q) {
    return q.source && q.source.kind === 'openstax' ? 'Source: OpenStax ' + q.source.book + ', “' + q.source.section + '” (adapted). CC BY 4.0.' : 'Source: Axiom Centre (original question).';
  }

  function renderQ() {
    var id = state.order[state.idx], q = byId[id], saved = state.answers[id];
    $('#qCounter').textContent = 'Question ' + (state.idx + 1) + ' of ' + TEST_LEN;
    var done = state.idx; $('#progressBar').style.width = (done / TEST_LEN * 100) + '%';
    var pb = $('#progress'); pb.setAttribute('aria-valuenow', done);
    $('#topicChip').textContent = TOPICS[topicKey(q.topic)].name;
    $('#qHeading').textContent = 'Question ' + (state.idx + 1);
    $('#stem').innerHTML = fmt(q.stem);
    $('#qSource').textContent = sourceLine(q);
    $('#prevBtn').disabled = state.idx === 0;
    $('#nextBtn').textContent = state.idx === TEST_LEN - 1 ? 'See my result' : 'Next';

    // route messages
    var tr = $('#transition'); tr.hidden = true;
    if (state.idx === 6 && state.route) {
      tr.textContent = state.route === 'strong' ? 'Strong start. The next questions are more demanding.' : 'Good. Next comes a mix of questions at a steady pace.'; tr.hidden = false;
    } else if (q.tier === 'stretch' && state.route !== 'strong' && byId[state.order[state.idx - 1]].tier !== 'stretch') {
      tr.textContent = 'The last few are exam-level stretch questions. Skipping some is completely normal.'; tr.hidden = false;
    }

    var area = $('#answerArea');
    if (q.kind === 'mcq') {
      var h = '<div class="opts" role="radiogroup" aria-label="Answer choices">';
      q.options.forEach(function (o, i) {
        h += '<button type="button" class="opt-btn" role="radio" aria-checked="' + (saved && saved.a === i ? 'true' : 'false') + '" data-i="' + i + '"><span class="l" aria-hidden="true">' + 'ABCD'.charAt(i) + '</span><span class="t">' + tex(o) + '</span></button>';
      });
      area.innerHTML = h + '</div>';
      $$('.opt-btn', area).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.opt-btn', area).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
          setAnswer(parseInt(b.getAttribute('data-i'), 10));
        });
      });
    } else {
      area.innerHTML = '<div class="num-wrap"><label for="numIn">Your answer (a number)</label><input id="numIn" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="numHint" value="' + (saved && saved.a != null ? esc(saved.a) : '') + '"><p class="hint" id="numHint">Type a number, for example 12, -3.5 or 3/4.</p></div>';
      $('#numIn').addEventListener('input', function (e) { var v = e.target.value.trim(); if (v && !isNaN(parseNum(v))) setAnswer(v); else { delete state.answers[id]; $('#nextBtn').disabled = true; } });
    }
    $('#nextBtn').disabled = !(saved && !saved.skipped);
    shownAt = Date.now(); $('#timer').textContent = fmtTime(activeMs());
    save();
  }
  function setAnswer(a) {
    var id = state.order[state.idx], q = byId[id], prev = state.answers[id] || {};
    state.answers[id] = { a: a, skipped: false, ok: isCorrect(q, a), ms: prev.ms || 0 };
    $('#nextBtn').disabled = false; save();
  }
  $('#skipBtn').addEventListener('click', function () {
    var id = state.order[state.idx], prev = state.answers[id] || {};
    state.answers[id] = { a: null, skipped: true, ok: false, ms: prev.ms || 0 };
    advance();
  });
  $('#nextBtn').addEventListener('click', advance);
  $('#prevBtn').addEventListener('click', function () { if (state.idx > 0) { addQMs(); state.idx--; renderQ(); } });

  function coreScore() {
    return bank.questions.filter(function (q) { return q.tier === 'core'; }).reduce(function (n, q) { var a = state.answers[q.id]; return n + (a && a.ok ? 1 : 0); }, 0);
  }
  function routeRest() {
    var cs = coreScore();
    state.route = cs >= 5 ? 'strong' : (cs <= 2 ? 'build' : 'steady');
    var std = bank.questions.filter(function (q) { return q.tier === 'standard'; }).map(function (q) { return q.id; }).sort(function (a, b) { return a - b; });
    var str = bank.questions.filter(function (q) { return q.tier === 'stretch'; }).map(function (q) { return q.id; }).sort(function (a, b) { return a - b; });
    var rest = [];
    if (state.route === 'strong') { for (var i = 0; i < Math.max(std.length, str.length); i++) { if (i < std.length) rest.push(std[i]); if (i < str.length) rest.push(str[i]); } }
    else rest = std.concat(str);
    state.order = state.order.slice(0, 6).concat(rest);
  }
  function advance() {
    var id = state.order[state.idx], a = state.answers[id];
    addQMs();
    ev('q_answered', { qid: id, n: state.idx + 1, ok: a ? !!a.ok : false, skipped: a ? !!a.skipped : true, ms: a ? a.ms : 0 });
    if (state.order.length === 6 && state.idx === 5) routeRest();
    if (state.idx >= TEST_LEN - 1) { finish(); return; }
    state.idx++; renderQ(); window.scrollTo(0, 0);
  }

  /* ---------- result ---------- */
  function compute() {
    var pts = 0, topics = {};
    bank.questions.forEach(function (q) {
      var k = topicKey(q.topic), t = topics[k] || (topics[k] = { got: 0, max: 0, n: 0 }), w = C.TIER_POINTS[q.tier], a = state.answers[q.id];
      t.max += w; t.n++; if (a && a.ok) { t.got += w; pts += w; }
    });
    var band = C.BANDS[0].label; C.BANDS.forEach(function (b) { if (pts >= b.min) band = b.label; });
    Object.keys(topics).forEach(function (k) {
      var t = topics[k], p = t.got / t.max;
      t.state = t.n < 2 ? 'na' : (p >= 0.75 ? 'secure' : (p >= 0.4 ? 'developing' : 'needs'));
      t.pct = p;
    });
    return { pts: pts, band: band, topics: topics };
  }
  function finish() {
    pauseClock(); state.stage = 'result';
    var r = compute(); state.band = r.band; state.pts = r.pts; save();
    ev('completed', { points: r.pts, band: r.band, seconds: Math.round(state.elapsedMs / 1000) });
    showResult(r);
  }
  var LBL = { secure: 'Secure', developing: 'Developing', needs: 'Needs work', na: 'Not enough questions' };
  function monthName(i) { return ['January','February','March','April','May','June','July','August','September','October','November','December'][i]; }
  function mnt(n) { return n.toLocaleString('en-US') + ' MNT'; }

  function earlyActive() {
    var now = params.get('today') ? new Date(params.get('today') + 'T12:00:00+08:00') : new Date();
    return now <= new Date(C.EARLY_BIRD_LAST_DAY + 'T23:59:59+08:00');
  }
  function priceHtml() {
    var P = C.PRICES_MNT, d = C.EARLY_BIRD_LAST_DAY.split('-'), endTxt = parseInt(d[2], 10) + ' ' + monthName(parseInt(d[1], 10) - 1);
    if (earlyActive()) {
      return '<p class="p-head">EARLY-BIRD UNTIL ' + endTxt.toUpperCase() + '</p>' +
        '<p class="p-main">' + mnt(P.early) + '<s>' + mnt(P.regular) + '</s></p><p style="margin:2px 0 0;font-size:.88rem">per student, per course, per month</p>' +
        '<ul><li>Two courses: ' + mnt(P.twoCourses) + ' per month</li><li>Friends discount: ' + mnt(P.friends2) + ' each for 2 friends, or ' + mnt(P.friends3) + ' each for 3</li></ul>' +
        '<p class="p-note">Discounts do not combine.</p>';
    }
    return '<p class="p-head">FEES</p><p class="p-main">' + mnt(P.regular) + '</p><p style="margin:2px 0 0;font-size:.88rem">per student, per course, per month</p>';
  }
  function showResult(r) {
    var nm = state.name ? state.name + ': ' : '';
    $('#resultFor').textContent = (state.name ? state.name.toUpperCase() + '’S' : 'YOUR') + ' LEVEL CHECK';
    $('#resultTitle').innerHTML = 'Level: <em>' + r.band + '</em>';
    $('#bandLine').textContent = r.pts + ' / 40 points';
    $('#bandSentence').textContent = BAND_TEXT[r.band].head + ' ' + BAND_TEXT[r.band].body + ' This is a starting point, not a prediction.';
    var weak = [], dev = [], list = '';
    Object.keys(TOPICS).forEach(function (k) {
      var t = r.topics[k]; if (!t) return;
      list += '<li><div class="t-row"><span class="t-name">' + TOPICS[k].name + '</span><span class="badge ' + t.state + '">' + LBL[t.state] + '</span></div>' +
        (t.state === 'needs' ? '<p class="tip"><strong>Practise first:</strong> ' + esc(TOPICS[k].tip) + '</p>' : '') + '</li>';
      if (t.state === 'needs') weak.push({ k: k, p: t.pct }); else if (t.state === 'developing') dev.push({ k: k, p: t.pct });
    });
    $('#topicList').innerHTML = list;
    weak.sort(function (a, b) { return a.p - b.p; }); dev.sort(function (a, b) { return a.p - b.p; });
    var focus = weak.concat(dev).slice(0, 3).map(function (x) { return TOPICS[x.k].name.toLowerCase(); });
    var csca = trackKey() === 'csca', fw = '';
    if (r.band === 'Foundation') fw = 'Weeks 1 to 2 rebuild the foundations' + (focus.length ? ' in ' + focus.join(', ') : '') + (csca ? ', then work through the rest of the CSCA syllabus at a steady pace.' : ', then move into straight lines, functions and trigonometry at a steady pace.');
    else if (r.band === 'Developing') fw = 'Weeks 1 to 2 strengthen ' + (focus.length ? focus.join(', ') : 'the weaker topics') + (csca ? ', then move through the rest of the CSCA syllabus.' : ', then move into the Pure Mathematics 1 core.');
    else if (r.band === 'Secure') fw = (focus.length ? 'Weeks 1 to 2 close the gaps in ' + focus.join(', ') + ' and start' : 'From week 1 we start') + ' exam-style ' + (csca ? 'CSCA' : 'Pure Mathematics 1') + ' practice.';
    else fw = csca ? 'From week 1: exam-style CSCA problems with timed practice.' : 'From week 1: exam-style Pure Mathematics 1 problems, with extension into Pure Mathematics 3 topics and timed practice.';
    $('#courseName').textContent = TRACKS[trackKey()].course;
    $('#courseWhy').textContent = 'Based on the topics tested, this is the class that fits' + (state.name ? ' ' + state.name : ' your child') + ' best. It is taught in person in a small group.';
    $('#firstWeeks').textContent = fw;
    $('#factStart').textContent = C.CLASSES_START_TEXT;
    $('#priceBlock').innerHTML = priceHtml();
    lastSummary = 'Hello Axiom Centre! ' + (state.name ? state.name + ' ' : 'My child ') + 'did the free level check (' + TRACKS[trackKey()].short + '). Level: ' + r.band + ' (' + r.pts + '/40).' + (focus.length ? ' To work on: ' + focus.join(', ') + '.' : '') + ' I would like to know about the class.';
    $('#reportBox').hidden = !C.LEAD_ENDPOINT;   // never promise an email that cannot be sent
    if (state.leadSent) { $('#leadForm').hidden = true; $('#leadDone').hidden = false; }
    go('result');
  }
  $('#retakeBtn').addEventListener('click', function () {
    state = blank(); state.campaign = campaign; save(); yearSel = null; $('#studentName').value = '';
    $$('#yearChips .chip,#view-track .choice').forEach(function (x) { x.setAttribute('aria-checked', 'false'); }); checkAbout();
    $('#leadForm').hidden = false; $('#leadDone').hidden = true; $('#leadForm').reset(); $('#leadSentTo').textContent = ''; refreshResume(); go('intro');
  });

  /* ---------- lead capture ---------- */
  function normEmail(s) {
    var v = String(s).trim().toLowerCase();
    return v.length <= 100 && /^[a-z0-9._%+\-]+@[a-z0-9\-]+(\.[a-z0-9\-]+)*\.[a-z]{2,}$/.test(v) ? v : null;
  }
  $('#leadForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#leadError'); err.hidden = true;
    var f = e.target;
    if (f.website.value) { $('#leadForm').hidden = true; $('#leadDone').hidden = false; return; }      // honeypot
    var email = normEmail(f.email.value);
    if (!email) { err.textContent = 'Please enter a valid email address, for example name@gmail.com.'; err.hidden = false; f.email.focus(); return; }
    var r = compute();
    var answers = state.order.map(function (id) { var a = state.answers[id] || {}; return { id: id, ok: !!a.ok, skipped: !!a.skipped, sec: Math.round((a.ms || 0) / 1000) }; });
    var topics = {}; Object.keys(r.topics).forEach(function (k) { topics[k] = r.topics[k].state; });
    post({ type: 'lead', sid: state.sid, campaign: campaign, t: new Date().toISOString(), email: email, parentName: f.parent.value.trim().slice(0, 60),
      studentName: state.name, year: state.year, track: state.track, points: r.pts, band: r.band, topics: topics, answers: answers,
      totalSeconds: Math.round(state.elapsedMs / 1000), consent: true });
    state.leadSent = true; save(); ev('email_left');
    $('#leadSentTo').textContent = ' to ' + email;
    $('#leadForm').hidden = true; $('#leadDone').hidden = false;
  });

  /* ---------- credits (generated from the question data) ---------- */
  function renderCredits(bank) {
    var ox = bank.questions.filter(function (q) { return q.source.kind === 'openstax'; }), orig = bank.questions.length - ox.length;
    $('#creditOpenstax').innerHTML = '<strong>OpenStax.</strong> ' + ox.length + ' of the ' + bank.questions.length + ' questions are adapted from <em>Precalculus 2e</em> by Jay Abramson (Arizona State University) with contributing authors, © Rice University / OpenStax, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. Changes made: each exercise was reformatted as a multiple-choice or numeric question, some units and wording were changed, and the answer options were written by Axiom Centre. OpenStax does not endorse Axiom Centre or this test.';
    $('#creditOriginal').innerHTML = '<strong>Original questions.</strong> The other ' + orig + ' AS / A Level questions (differentiation and integration), and all CSCA questions, were written by Axiom Centre.';
    var items = bank.questions.slice().sort(function (a, b) { return a.id - b.id; }).filter(function (q) { return q.source.kind === 'openstax'; }).map(function (q) {
      return '<li>Bank question ' + q.id + ': ' + esc(q.source.section) + ', exercise ' + esc(q.source.exercise) + '</li>';
    });
    $('#creditList').innerHTML = items.join('');
  }

  /* ---------- resume + init ---------- */
  function refreshResume() {
    var old = $('#resumeBox'); if (old) old.parentNode.removeChild(old);
    if (state.stage !== 'test' && state.stage !== 'result') return;
    var box = document.createElement('div'); box.id = 'resumeBox'; box.style.margin = '0 0 14px';
    var txt = state.stage === 'result' ? 'Үр дүнгээ харах' : 'Тестээ үргэлжлүүлэх (' + (state.idx + 1) + '/20)';
    box.innerHTML = '<button type="button" class="btn btn-dark btn-xl" id="resumeBtn" style="border-color:#fff">' + txt + '</button>';
    $('#startBtn').parentNode.insertBefore(box, $('#startBtn'));
    $('#resumeBtn').addEventListener('click', function () {
      Promise.all([loadBank(), loadKatex()]).then(function () {
        $('#topbarTag').textContent = TRACKS[trackKey()].tag;
        if (state.stage === 'result') { showResult(compute()); }
        else { go('test'); startTest(); }
      });
    });
  }

  $('#footAddress').textContent = C.ADDRESS;
  wireCtas(); refreshResume(); flush();
  ev('page_view');
  loadBank().catch(function () {});
  window.addEventListener('load', function () { setTimeout(function () { loadKatex().catch(function () {}); }, 2500); });
  window.addEventListener('pagehide', function () { if (cur === 'test') { addQMs(); pauseClock(); } });
  show('intro');
})();
