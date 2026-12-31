/* Axiom course page: price, contact buttons and tap counting. ES2017, no optional chaining (Facebook in-app browsers). */
(function () {
  'use strict';
  var C = window.AXIOM, $ = function (s) { return document.querySelector(s); };
  var params = new URLSearchParams(location.search);
  function lsGet(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  // Saved by the level check (assets/js/app.js) in the same browser, if a test was taken there.
  var saved = lsGet('axiom-lt-v1') || {};
  var campaign = (params.get('c') || params.get('utm_campaign') || saved.campaign || '').slice(0, 60).replace(/[^\w\-.]/g, '');
  var sid = saved.sid || Math.random().toString(36).slice(2, 10);

  /* ---------- counting (no personal data) ---------- */
  function queue(p) { var q = lsGet('axiom-lt-outbox') || []; q.push(p); if (q.length > 200) q.shift(); lsSet('axiom-lt-outbox', q); }   // sent on the next visit to the tests
  function ev(name, extra) {
    var p = { type: 'event', event: name, sid: sid, campaign: campaign, track: saved.track || '', t: new Date().toISOString(), page: 'course' };
    if (extra) for (var k in extra) p[k] = extra[k];
    if (!C.LEAD_ENDPOINT) { queue(p); return; }
    try {
      fetch(C.LEAD_ENDPOINT, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(p) }).catch(function () { queue(p); });
    } catch (e) { queue(p); }
  }

  // Page language: see assets/js/i18n.js
  function L(mn, en) { return window.AXIOM_LANG && window.AXIOM_LANG.get() === 'en' ? en : mn; }

  /* ---------- price ---------- */
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  function mnt(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ',') + L(' төгрөг', ' MNT'); }
  function discountActive() {
    if (!C.PRICES_MNT.discounted) return false;
    if (!C.DISCOUNT_LAST_DAY) return true;
    var now = params.get('today') ? new Date(params.get('today') + 'T12:00:00+08:00') : new Date();   // ?today=2027-02-01 previews another day
    return now <= new Date(C.DISCOUNT_LAST_DAY + 'T23:59:59+08:00');
  }
  function priceHtml() {
    var P = C.PRICES_MNT, per = '<p class="p-per">' + L('Нэг сурагч, нэг хичээл, нэг сарын төлбөр', 'Per student, per course, per month') + '</p>';
    if (!discountActive()) return '<p class="p-head">' + L('Үнэ', 'Price') + '</p><p class="p-main">' + mnt(P.regular) + '</p>' + per;
    var d = (C.DISCOUNT_LAST_DAY || '').split('-');
    var until = d.length === 3 ? L(' (' + parseInt(d[1], 10) + '-р сарын ' + parseInt(d[2], 10) + ' хүртэл)', ' (until ' + parseInt(d[2], 10) + ' ' + MONTHS[parseInt(d[1], 10) - 1] + ')') : '';
    return '<p class="p-head">' + L('Хямдралтай үнэ', 'Discounted price') + until + '</p><p class="p-main">' + mnt(P.discounted) + ' <s>' + mnt(P.regular) + '</s></p>' + per;
  }

  /* ---------- contact ---------- */
  var NAMES = { asa: 'AS / A Level Maths', asap: 'AS / A Level Physics', csca: 'CSCA Maths', cscap: 'CSCA Physics', unsure: 'AS / A Level Maths' };
  var level = saved.stage === 'result' && NAMES[saved.track] && saved.band ? NAMES[saved.track] + ', ' + saved.band + ' (' + saved.pts + '/40)' : '';
  function message() {
    return L('Сайн байна уу! Математикийн танхимын хичээлийн талаар асуух гэсэн юм.', 'Hello! I would like to ask about your in-person maths classes.') +
      (level ? L(' Түвшин тогтоох тестийн үр дүн: ', ' My level check result: ') + level + '.' : '');
  }

  var call = $('#callBtn'); call.href = 'tel:' + C.PHONES[0].tel;
  function render() {      // everything on this page that is filled in from config.js or the saved result
    $('#priceBlock').innerHTML = priceHtml();
    $('[data-start]').textContent = L(C.CLASSES_START_TEXT, C.CLASSES_START_TEXT_EN);
    $('#address').textContent = L(C.ADDRESS, C.ADDRESS_EN);
    call.textContent = L('Залгах: ', 'Call ') + C.PHONES[0].label;
    if (level) { $('#msgNote').textContent = L('Messenger товч дарахад хуулагдах мессежид тестийн үр дүн орно: ', 'The message copied when you tap the Messenger button includes your test result: ') + level + '.'; $('#msgNote').hidden = false; }
  }
  render();
  if (window.AXIOM_LANG) window.AXIOM_LANG.onChange(render);
  call.addEventListener('click', function () { ev('call_tap'); });

  var toastT;
  function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(function () { t.hidden = true; }, 4200); }
  $('#msgBtn').addEventListener('click', function () {
    ev('messenger_tap', { band: level ? saved.band : '' });
    var ref = 'course' + (level ? '_' + String(saved.band).toLowerCase() + '_' + saved.track : '') + (campaign ? '_' + campaign : '');
    var go = function () { setTimeout(function () { location.href = C.MESSENGER_URL + (C.MESSENGER_URL.indexOf('?') > -1 ? '&' : '?') + 'ref=' + encodeURIComponent(ref); }, 900); };
    var copied = navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(message()) : Promise.reject(new Error('copy'));
    var slow = new Promise(function (res, rej) { setTimeout(rej, 1200); });      // some in-app browsers never answer the copy request
    Promise.race([copied, slow]).then(function () { toast(L('Мессеж хуулагдлаа. Чатад буулгаад (paste) илгээгээрэй.', 'Message copied. Paste it in the chat and send.')); }, function () { toast(L('Messenger нээгдэж байна.', 'Opening Messenger.')); }).then(go);
  });

  ev('page_view');
})();
