/* Axiom level check: single-file app, no framework. ES2017, no optional chaining (Facebook in-app browsers). */
(function () {
  'use strict';
  var C = window.AXIOM;
  var KEY = 'axiom-lt-v1', OUTBOX = 'axiom-lt-outbox';
  var TEST_LEN = 20;
  // Page language (assets/js/i18n.js). The tests and results are always in English.
  function L(mn, en) { return window.AXIOM_LANG && window.AXIOM_LANG.get() === 'en' ? en : mn; }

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
    cs_prob:   { name: 'Probability and statistics', tip: 'Practise counting all equally likely outcomes, handling draws without replacement, and working out the mean before the variance.' },
    ph_meas: { name: "Units and uncertainty", tip: "Practise breaking a unit into kg, m, s and A, and adding percentage uncertainties: multiply each one by the power it is raised to." },
    ph_motion: { name: "Motion and forces", tip: "Practise splitting motion and forces into two perpendicular directions. Draw a free-body diagram, find the resultant force, then use F = ma." },
    ph_energy: { name: "Energy and materials", tip: "Practise writing an energy balance (energy in = useful energy out + energy wasted), and link stress, strain and the Young modulus step by step." },
    ph_waves: { name: "Waves", tip: "Practise v = f × wavelength, the double-slit formula, and drawing stationary waves: one loop is half a wavelength." },
    ph_elec: { name: "Electric circuits", tip: "Practise combining resistors, R = ρL/A and internal resistance. Find the total resistance and the current first, then each voltage." },
    ph_part: { name: "Nuclear and particle physics", tip: "Practise balancing nucleon and proton numbers in decay equations, and learn which quark changes in beta decay." },
    ph_a2: { name: "A Level topics: fields, gases, oscillations", tip: "Practise working with ratios. Measure distance from the centre of a planet, use kelvin for gases, and link period to angular frequency." },
    cp_mech: { name: "Forces, motion and gravitation", tip: "Practise free-body diagrams: treat connected blocks as one object first, then look at one block alone. For orbits, set gravity equal to the centripetal force." },
    cp_energy: { name: "Energy and momentum", tip: "Practise choosing the right law: momentum is conserved in a collision, kinetic energy often is not. Give velocities a sign for their direction." },
    cp_elec: { name: "Electric fields and circuits", tip: "Practise Coulomb's law with ratios, motion of charges between plates, and circuits with internal resistance." },
    cp_mag: { name: "Magnetism and induction", tip: "Practise F = BIL, circular motion of charges in a field, and e.m.f. = number of turns × rate of change of flux." },
    cp_thermo: { name: "Thermal physics", tip: "Practise the gas laws in kelvin, and the signs in the first law: heat absorbed is positive, work done by the gas lowers its internal energy." },
    cp_opt: { name: "Waves and optics", tip: "Practise Snell's law and the critical angle, the double-slit fringe spacing (wavelength × screen distance ÷ slit separation), and how a point on a wave moves during one period." },
    cp_mod: { name: "Modern physics", tip: "Practise the photoelectric equation (photon energy = work function + maximum kinetic energy) and counting half-lives." }
  };
  // single-question topics are rated together with their syllabus module
  var TOPIC_GROUP = { cs_stat: 'cs_prob', cs_calc: 'cs_func' };
  var topicKey = function (t) { return TOPIC_GROUP[t] || t; };
  // Track keys are also stored in visitors' browsers and in the leads sheet: do not rename them.
  var TRACKS = {
    asa:   { file: 'data/questions.json',              tag: 'AS / A LEVEL MATHS',   short: 'AS / A Level Maths',   course: 'AS / A Level Maths (Cambridge 9709)' },
    asap:  { file: 'data/questions-asa-physics.json',  tag: 'AS / A LEVEL PHYSICS', short: 'AS / A Level Physics', course: 'AS / A Level Physics (Cambridge 9702)' },
    csca:  { file: 'data/questions-csca.json',         tag: 'CSCA MATHS',           short: 'CSCA Maths',           course: 'CSCA Maths' },
    cscap: { file: 'data/questions-csca-physics.json', tag: 'CSCA PHYSICS',         short: 'CSCA Physics',         course: 'CSCA Physics' }
  };
  // `pending` is a test that was tapped but not begun yet, so saved progress in another test is kept until then.
  var pending = null;
  function trackKey() { var t = pending || state.track; return TRACKS[t] ? t : 'asa'; }   // older visits may hold 'unsure'
  // Used in the text students share (Mongolian, genitive: "<name> түвшин")
  var SHARE_NAME = { asa: 'AS / A Level математикийн', asap: 'AS / A Level физикийн', csca: 'CSCA математикийн', cscap: 'CSCA физикийн' };
  // Shown for all four tests: keep these free of subject-specific advice.
  var BAND_TEXT = {
    Foundation: 'Some core topics need rebuilding first. Take them one at a time, starting with the ones listed below.',
    Developing: 'You have a base to build on. Some topics are working, and others need focused practice.',
    Secure:     'Your foundations are in place. Close the last few gaps, then spend your time on exam-style problems.',
    Advanced:   'You are strong across most topics. Work on exam technique, speed and the hardest question types next.'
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
    var p = { type: 'event', event: name, sid: state.sid, campaign: campaign, track: pending || state.track || '', t: new Date().toISOString() };
    if (extra) for (var k in extra) p[k] = extra[k];
    post(p);
  }
  window.addEventListener('online', flush);

  /* ---------- data ---------- */
  var banks = {}, bank = null, byId = {};
  function fetchBank(key) {
    if (banks[key]) return Promise.resolve(banks[key]);
    return fetch(TRACKS[key].file).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
      banks[key] = d; d.questions.forEach(function (q) { byId[q.id] = q; }); return d;
    });
  }
  function loadBank() {
    var key = trackKey();
    return fetchBank(key).then(function (d) { if (key === trackKey()) bank = d; return d; });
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
  var VIEWS = ['intro', 'about', 'test', 'result'], cur = 'intro';
  function show(name) {
    cur = name;
    VIEWS.forEach(function (v) { var el = $('#view-' + v); el.hidden = v !== name; el.classList.toggle('active', v === name); });
    var intro = name === 'intro', tag = $('#topbarTag'), lang = $('.lang');      // first page: language toggle. Test pages: the test's name.
    tag.textContent = intro ? '' : TRACKS[trackKey()].tag; tag.hidden = intro; if (lang) lang.hidden = !intro;
    window.scrollTo(0, 0);
    var h = $('#view-' + name + ' h1, #view-' + name + ' h2'); if (h) { h.setAttribute('tabindex', '-1'); try { h.focus({ preventScroll: true }); } catch (e) {} }
  }
  function go(stage) { state.stage = stage; save(); show(stage); }

  /* ---------- toast ---------- */
  var toastT; function toast(msg) { var t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 4200); }

  /* ---------- follow links + tap counting ---------- */
  var ICON = {
    facebook: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M13.6 21v-8h2.7l.5-3.2h-3.2V7.7c0-.9.4-1.7 1.8-1.7h1.5V3.2S15.6 3 14.3 3C11.6 3 10 4.6 10 7.5v2.3H7V13h3v8z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".6" fill="currentColor"/></svg>'
  };
  var SOCIAL = { facebook: { name: 'Facebook', url: C.FACEBOOK_URL }, instagram: { name: 'Instagram', url: C.INSTAGRAM_URL } };
  $$('[data-follow]').forEach(function (el) {
    el.innerHTML = Object.keys(SOCIAL).map(function (k) {
      return '<a class="btn btn-dark" data-ev="follow_tap" data-chosen="' + k + '" href="' + esc(SOCIAL[k].url) + '" target="_blank" rel="noopener">' + ICON[k] + '<span>' + SOCIAL[k].name + '</span></a>';
    }).join('');
  });
  $$('.footer [data-ev=follow_tap]').forEach(function (a) { a.href = SOCIAL[a.getAttribute('data-chosen')].url; });
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('[data-ev]') : null; if (!a) return;
    var ch = a.getAttribute('data-chosen'); ev(a.getAttribute('data-ev'), ch ? { chosen: ch } : null);
  });

  /* ---------- flow: pick a test, then two quick questions ---------- */
  var LOAD_FAIL = 'Could not load the test. Please check your connection and try again.';
  function pick(t) {
    pending = t; ev('start'); ev('track_chosen', { chosen: t });
    $('#aboutTrack').textContent = TRACKS[t].short + ' · 20 questions';
    $('#calcNote').textContent = t === 'cscap' ? 'These questions are written to be done without a calculator. Have some paper ready.' : 'Have some paper ready. You can use a calculator.';
    show('about');
    loadBank().catch(function () {}); loadKatex().catch(function () {});   // in the background; beginning the test waits for both
  }
  $$('[data-track]').forEach(function (b) { b.addEventListener('click', function () { pick(b.getAttribute('data-track')); }); });
  function backToTests() { pending = null; refreshResume(); show('intro'); }
  $('#otherTest').addEventListener('click', backToTests);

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
    var btn = $('#beginTest'), label = btn.textContent; btn.disabled = true; btn.textContent = 'Loading…';
    Promise.all([loadBank(), loadKatex()]).then(function () {
      if (cur !== 'about') return;
      state.track = trackKey(); pending = null;
      state.year = yearSel; state.name = $('#studentName').value.trim().slice(0, 40);
      state.order = bank.questions.filter(function (q) { return q.tier === 'core'; }).map(function (q) { return q.id; }).sort(function (a, b) { return a - b; });
      state.answers = {}; state.idx = 0; state.elapsedMs = 0; state.route = null; state.leadSent = false; state.band = ''; state.pts = 0;
      try { history.replaceState(null, '', location.pathname); } catch (x) {}   // a reload should not reopen a ?t= link
      go('test'); startTest();
    }).catch(function () { toast(LOAD_FAIL); }).then(function () { btn.textContent = label; checkAbout(); });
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
  // A number followed by % or a unit ("75%", "350 m/s", "8V") counts as the number. Anything else, such as "3/4x", is not read.
  var UNIT = '(?:[kmcnpuµμGМмк]?(?:Hz|Pa|eV|Wb|m|s|g|N|J|W|V|A|C|K|T|F|H|\u03a9|\u2126|ohms?|Гц|Па|Дж|Вт|Ом|м|с|г|Н|В|А|К)|mol|rad|deg|degrees?|°[CС]?|min|mins|h|hr|hours?|sec|secs|seconds?|met(?:re|er)s?|joules?|volts?|amps?|newtons?|watts?|hertz|мин|цаг|метр|секунд)';
  var UNIT_POW = '(?:\\^?[-−]?[1-4](?![0-9A-Za-zА-Яа-я])|[⁻]?[¹²³⁴])?';
  var WITH_UNIT = new RegExp('^([-−]?\\s*[\\d.,]+(?: \\d{3})*(?:\\s*/\\s*[-−]?[\\d.,]+)?)\\s*(?:%|percent|хувь|' + UNIT + UNIT_POW + '(?:\\s*(?:/|per|·|⋅|\\*|\\.)?\\s*' + UNIT + UNIT_POW + '){0,5})$', 'i');
  function readNum(s) {
    var v = parseNum(s), m;
    if (isNaN(v) && (m = String(s).trim().match(WITH_UNIT))) return { v: parseNum(m[1]), extra: true };
    return { v: v, extra: /\d\s+\d|,/.test(String(s).trim()) };      // "3 4" and "3, 4" have always been read as one number: say so
  }
  function isCorrect(q, a) {
    var canon = q.kind === 'num' ? String(Math.round(readNum(a).v * 1e6) / 1e6) : String(a);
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
        h += '<button type="button" class="opt-btn" role="radio" aria-checked="' + (saved && saved.a === i ? 'true' : 'false') + '" data-i="' + i + '"><span class="l" aria-hidden="true">' + 'ABCD'.charAt(i) + '</span><span class="t">' + tex(o.replace(/,\\ /g, ',\\ \\allowbreak ')) + '</span></button>';
      });
      area.innerHTML = h + '</div>';
      $$('.opt-btn', area).forEach(function (b) {
        b.addEventListener('click', function () {
          $$('.opt-btn', area).forEach(function (x) { x.setAttribute('aria-checked', x === b ? 'true' : 'false'); });
          setAnswer(parseInt(b.getAttribute('data-i'), 10));
        });
      });
    } else {
      area.innerHTML = '<div class="num-wrap"><label for="numIn">Your answer (a number)</label><input id="numIn" type="text" inputmode="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="numHint numMsg" value="' + (saved && saved.a != null ? esc(saved.a) : '') + '"><p class="hint" id="numHint">Type a number, for example 12, -3.5 or 3/4.</p><p class="hint" id="numMsg" role="status"></p></div>';
      var numT, numIn = $('#numIn'), msg = $('#numMsg');
      var tell = function () {          // explain why Next is off, or how a unit was read
        clearTimeout(numT); var v = numIn.value.trim(), r = readNum(v);
        msg.className = v && isNaN(r.v) ? 'form-error' : 'hint';
        msg.textContent = !v ? '' : (isNaN(r.v) ? 'Type a number only.' : (r.extra ? 'Read as ' + Math.round(r.v * 1e6) / 1e6 + '.' : ''));
      };
      numIn.addEventListener('input', function () {
        var v = numIn.value.trim();
        if (v && !isNaN(readNum(v).v)) setAnswer(v); else { delete state.answers[id]; $('#nextBtn').disabled = true; }
        clearTimeout(numT); numT = setTimeout(function () { if (document.body.contains(numIn)) tell(); }, 700);
      });
      numIn.addEventListener('blur', tell); tell();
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
  // Up to three topics to begin with, weakest first. A Level (A2) physics topics are not taught to AS students yet:
  // they come last, and drop out whenever another topic needs work.
  var LATER = { ph_a2: 'Skip this if you have not started A Level (A2) topics yet.' };
  function startTopics(topics) {
    var by = function (st) {
      return Object.keys(topics).filter(function (k) { return topics[k].state === st; }).sort(function (a, b) { return topics[a].pct - topics[b].pct; });
    };
    var weak = by('needs'), all = weak.concat(by('developing')), now = function (k) { return !LATER[k]; };
    var first = all.filter(now), later = weak.some(now) ? [] : all.filter(function (k) { return LATER[k]; });
    return first.concat(later).slice(0, 3);
  }
  function meterHtml(pts) {
    return '<div class="meter-bar"><i style="width:' + (pts / 40 * 100) + '%"></i></div><div class="meter-names">' + C.BANDS.map(function (b, i) {
      var end = i + 1 < C.BANDS.length ? C.BANDS[i + 1].min : 41;
      return '<span class="' + (pts >= b.min && pts < end ? 'on' : '') + '">' + b.label + '</span>';
    }).join('') + '</div>';
  }
  function shareLink() { return C.SITE_URL + '?t=' + trackKey() + '&c=share' + L('', '&lang=en'); }
  function shareText(pts) {
    return L('Би Axiom-ийн ' + SHARE_NAME[trackKey()] + ' түвшин тогтоох тестэд ' + pts + '/40 оноо авлаа. Өөрөө хэд авахаа шалгаарай:',
      'I scored ' + pts + '/40 on Axiom’s ' + TRACKS[trackKey()].short + ' level check. See what you get:');
  }

  function showResult(r) {
    state.band = r.band; state.pts = r.pts;
    $('#resultFor').textContent = (state.name ? state.name + '’s ' : 'Your ') + TRACKS[trackKey()].short + ' level check';
    $('#resultTitle').innerHTML = 'Level: <em>' + r.band + '</em>';
    $('#bandLine').textContent = r.pts + ' / 40 points';
    $('#meter').innerHTML = meterHtml(r.pts);
    $('#bandSentence').textContent = BAND_TEXT[r.band];
    $('#topicList').innerHTML = Object.keys(TOPICS).filter(function (k) { return r.topics[k]; }).map(function (k) {
      var st = r.topics[k].state;
      return '<li><div class="t-row"><span class="t-name">' + esc(TOPICS[k].name) + '</span><span class="lvl ' + st + '">' + LBL[st] + '</span></div>' +
        (st === 'needs' ? '<p class="tip">' + esc(TOPICS[k].tip) + (LATER[k] ? ' <strong>' + LATER[k] + '</strong>' : '') + '</p>' : '') + '</li>';
    }).join('');
    var first = startTopics(r.topics);
    $('#startWith').innerHTML = first.length ? '<strong>Start with these topics:</strong> ' + first.map(function (k) { return esc(TOPICS[k].name) + (LATER[k] ? ' (only if you have started A2)' : ''); }).join('; ') + '.'
      : '<strong>No weak topics showed up.</strong> Try timed, exam-style questions next.';
    $('#shareText').textContent = shareText(r.pts) + ' ' + shareLink();
    $('#reportBox').hidden = !C.LEAD_ENDPOINT || (C.REPORT_EMAIL_TRACKS || []).indexOf(trackKey()) < 0;   // never promise an email that cannot be sent
    $('#leadForm').hidden = !!state.leadSent; $('#leadDone').hidden = !state.leadSent;
    if (!state.leadSent) { $('#leadForm').reset(); $('#leadError').hidden = true; $('#leadSentTo').textContent = ''; }
    go('result');
  }
  // The finished result stays saved until another test begins, so it can be reopened from the first page.
  $('#retakeBtn').addEventListener('click', backToTests);

  /* ---------- share ---------- */
  function copyText(t) {
    function old() {
      var a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      document.body.appendChild(a); a.select(); a.setSelectionRange(0, t.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {} document.body.removeChild(a);
      return ok ? Promise.resolve() : Promise.reject(new Error('copy'));
    }
    return navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).catch(old) : old();
  }
  $('#shareBtn').addEventListener('click', function () {
    var text = shareText(state.pts), url = shareLink();
    function copy() {
      copyText(text + ' ' + url).then(function () { toast('Copied. Paste it in a chat or a story.'); })
        .catch(function () { toast('Could not copy. Press and hold the text above to copy it.'); });
    }
    ev('share_tap', { chosen: navigator.share ? 'native' : 'copy' });
    if (!navigator.share) { copy(); return; }
    navigator.share({ text: text, url: url }).catch(function (e) { if (!e || e.name !== 'AbortError') copy(); });   // AbortError: closed by the student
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
    post({ type: 'lead', sid: state.sid, campaign: campaign, t: new Date().toISOString(), email: email, parentName: '',
      studentName: state.name, year: state.year, track: state.track, points: r.pts, band: r.band, topics: topics, answers: answers,
      totalSeconds: Math.round(state.elapsedMs / 1000), consent: true });
    state.leadSent = true; save(); ev('email_left');
    $('#leadSentTo').textContent = ' to ' + email;
    $('#leadForm').hidden = true; $('#leadDone').hidden = false;
  });

  /* ---------- credits (generated from the question data) ---------- */
  function renderCredits(bank) {
    var ox = bank.questions.filter(function (q) { return q.source.kind === 'openstax'; }), orig = bank.questions.length - ox.length;
    $('#creditOpenstax').innerHTML = '<strong>OpenStax.</strong> ' + ox.length + ' of the ' + bank.questions.length + ' AS / A Level Maths questions are adapted from <em>Precalculus 2e</em> by Jay Abramson (Arizona State University) with contributing authors, © Rice University / OpenStax, licensed under <a href="https://creativecommons.org/licenses/by/4.0/" rel="noopener">CC BY 4.0</a>. Changes made: each exercise was reformatted as a multiple-choice or numeric question, some units and wording were changed, and the answer options were written by Axiom Centre. OpenStax does not endorse Axiom Centre or this test.';
    $('#creditOriginal').innerHTML = '<strong>Original questions.</strong> The other ' + orig + ' AS / A Level Maths questions (differentiation and integration), and all questions in the CSCA Maths, AS / A Level Physics and CSCA Physics tests, were written for Axiom Centre.';
    var items = bank.questions.slice().sort(function (a, b) { return a.id - b.id; }).filter(function (q) { return q.source.kind === 'openstax'; }).map(function (q) {
      return '<li>Bank question ' + q.id + ': ' + esc(q.source.section) + ', exercise ' + esc(q.source.exercise) + '</li>';
    });
    $('#creditList').innerHTML = items.join('');
  }
  // Only the AS / A Level Maths set holds adapted questions, so it is read for the credits whichever test is taken.
  $('#credits').addEventListener('toggle', function () { if (this.open && !$('#creditList').children.length) fetchBank('asa').then(renderCredits).catch(function () {}); });

  /* ---------- resume + init ---------- */
  function refreshResume() {
    var box = $('#resumeBox'); box.innerHTML = ''; box.hidden = true;
    if (state.stage !== 'test' && state.stage !== 'result') return;
    var txt = state.stage === 'result' ? L('Өмнөх үр дүнгээ харах', 'See my last result') : L('Тестээ үргэлжлүүлэх', 'Continue my test') + ' (' + (state.idx + 1) + '/20)';
    box.innerHTML = '<button type="button" class="btn btn-resume btn-xl" id="resumeBtn"><span>' + txt + '</span><small lang="en">' + TRACKS[trackKey()].short + '</small></button>';
    box.hidden = false;
    $('#resumeBtn').addEventListener('click', function () {
      pending = null;
      Promise.all([loadBank(), loadKatex()]).then(function () {
        if (state.stage === 'result') showResult(compute()); else { go('test'); startTest(); }
      }).catch(function () { toast(L('Тестийг ачаалж чадсангүй. Интернэт холболтоо шалгаад дахин оролдоорой.', LOAD_FAIL)); });
    });
  }

  refreshResume(); flush();
  if (window.AXIOM_LANG) window.AXIOM_LANG.onChange(refreshResume);
  ev('page_view');
  if (state.stage === 'test' || state.stage === 'result') loadBank().catch(function () {});
  window.addEventListener('load', function () { setTimeout(function () { loadKatex().catch(function () {}); }, 2500); });
  window.addEventListener('pagehide', function () { if (cur === 'test') { addQMs(); pauseClock(); } });
  // Links such as ?t=cscap open that test directly, unless another test is in progress.
  var linked = params.get('t');
  if (linked && TRACKS.hasOwnProperty(linked) && state.stage !== 'test') pick(linked); else show('intro');
})();
