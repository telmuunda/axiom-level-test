/* Language toggle (MN / EN) for index.html and course.html.
   The Mongolian text lives in the HTML. The English text lives here, matched by each element's data-en="key".
   When you change a Mongolian line in the HTML, change its English line here too.
   ES2017, no optional chaining (Facebook in-app browsers). */
(function () {
  'use strict';
  var KEY = 'axiom-lang';

  var EN = {
    /* ----- index.html ----- */
    'title': 'Check your level in 20 questions | Axiom Centre',
    'hero.h1': 'Check your level in <em>20 questions</em>',
    'hero.lead': 'Free maths and physics tests. See which topics you are strong in and what to revise first. No sign-up needed.',
    'pick.title': 'Choose your test',
    'maths': 'Maths',
    'physics': 'Physics',
    'p.9709': 'Cambridge 9709',
    'p.9702': 'Cambridge 9702',
    'pick.note': 'Choose AS / A Level if you follow the Cambridge programme, or CSCA if you are preparing to apply to universities in China.',
    'trust.aria': 'At a glance',
    'trust.1': '<strong>Free</strong><span>No sign-up, no payment</span>',
    'trust.2': '<strong>15–20 minutes</strong><span>You can pause and continue later</span>',
    'trust.3': '<strong>Instant result</strong><span>Your level, topic by topic</span>',
    'res.h': 'What your result shows',
    'res.p': 'As soon as you finish, you see your level, how you did in each topic, and which topics to revise first. Each weak topic comes with advice on what to practise.',
    'res.aria': 'Sample result: Secure level, 26/40 points, and how four topics went',
    'res.tag': 'Sample result',
    'how.h': 'How it works',
    'how.1': '<strong>Choose a test.</strong> All four are free.',
    'how.2': '<strong>Answer 20 questions.</strong> One question per screen. If you don’t know, tap “I’m not sure” to skip it.',
    'how.3': '<strong>See your result.</strong> Share it with friends and see who scores higher.',
    'pre.h': 'Before you start',
    'pre.1': '<strong>Questions and results are in English.</strong> It also helps you get used to exam vocabulary.',
    'pre.2': '<strong>Do it on your own.</strong> Your result is only accurate if you work without help.',
    'pre.3': '<strong>You can use paper and a calculator.</strong> The CSCA Physics questions are designed to be done without a calculator.',
    'pre.4': '<strong>This is not a grade prediction.</strong> 20 questions only show you where to start.',
    'pre.5': '<strong>Privacy.</strong> We don’t ask for your email or phone number to take a test. You only leave an address if you want your report by email.',
    'follow.eq': 'Spot the mistake',
    'follow.h': 'Follow Axiom',
    'follow.p': 'We regularly post step-by-step worked problems, spot-the-mistake challenges and exam tips.',
    'course.line': 'Interested in in-person classes in Ulaanbaatar? <a href="course.html" data-ev="course_tap">See the course details</a>',
    'foot.course': 'In-person class details',

    /* ----- course.html ----- */
    'c.title': 'In-person maths classes: AS / A Level, CSCA | Axiom Centre',
    'c.tag': 'Free test',
    'c.h1': 'In-person <em>maths classes</em>',
    'c.lead': 'AS / A Level and CSCA maths, taught in small groups in Ulaanbaatar.',
    'c.cta': 'Price and contact',
    'c.t1': 'First day of classes',
    'c.t2': '<strong>6–8 students</strong><span>Per group</span>',
    'c.t3': '<strong>3 times a week</strong><span>120 minutes each</span>',
    'c.about.h': 'About us',
    'c.about.p': 'Axiom Centre is a tutoring centre in Ulaanbaatar that teaches AS / A Level and CSCA maths in person, in small groups. Our <a href="./">free level check</a> shows your current level and helps decide where your lessons should start.',
    'c.learn.h': 'What you will learn',
    'c.al.h': 'AS / A Level Maths',
    'c.al.1': '<strong>Pure Mathematics 1 and 3:</strong> algebra, functions, coordinate geometry, trigonometry, series, differentiation, integration',
    'c.al.2': '<strong>Probability and statistics</strong>',
    'c.al.3': '<strong>Mechanics</strong>',
    'c.al.end': 'You practise with exam-style problems.',
    'c.cs.h': 'CSCA Maths',
    'c.cs.for': 'For applicants to universities in China',
    'c.cs.1': 'Sets and inequalities',
    'c.cs.2': 'Functions, sequences, derivatives',
    'c.cs.3': 'Geometry and algebra',
    'c.cs.4': 'Probability and statistics',
    'c.cs.end': 'You do timed practice and learn exam strategy.',
    'c.str.h': 'How the classes work',
    'c.str.1': '<strong>3 times</strong> a week, <strong>120 minutes</strong> each',
    'c.str.2': '<strong>6–8 students</strong> per group',
    'c.str.3': '<strong>In person</strong>, in Ulaanbaatar',
    'c.str.4': 'The first weeks fill the gaps in your weaker topics, then you move on to exam-level problems',
    'c.adv.h': 'Advantages',
    'c.adv.1': '<strong>Small groups.</strong> The teacher can work with every student.',
    'c.adv.2': '<strong>Starts at your level.</strong> Your test result helps choose the topics you begin with.',
    'c.adv.3': '<strong>The teacher has taken these exams.</strong> CSCA Maths 95, A Level Maths A, SAT Math 800. These are the teacher’s own scores and do not promise a student’s result.',
    'c.ask.h': 'Price and contact',
    'c.msg': 'Ask on Messenger',
    'c.addr': 'Address:',
    'c.back': 'Check your level for free',
    'c.foot': 'We count page visits and button taps on this page without your name, phone number or email. No cookies or advertising trackers.'
  };

  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function valid(l) { return l === 'mn' || l === 'en' ? l : null; }

  var fromUrl = valid(new URLSearchParams(location.search).get('lang'));     // ?lang=en opens the page in English
  var lang = fromUrl || valid(stored()) || 'mn';
  var listeners = [], MN = null, titleKey = document.documentElement.getAttribute('data-en-title');

  function remember() { try { localStorage.setItem(KEY, lang); } catch (e) {} }
  function apply() {
    var els = $$('[data-en]'), labels = $$('[data-en-label]');
    if (!MN) MN = { title: document.title, html: els.map(function (e) { return e.innerHTML; }), label: labels.map(function (e) { return e.getAttribute('aria-label'); }) };
    els.forEach(function (e, i) { e.innerHTML = lang === 'en' ? EN[e.getAttribute('data-en')] : MN.html[i]; });
    labels.forEach(function (e, i) { e.setAttribute('aria-label', lang === 'en' ? EN[e.getAttribute('data-en-label')] : MN.label[i]); });
    document.title = lang === 'en' ? EN[titleKey] : MN.title;
    document.documentElement.lang = lang;
    $$('[data-lang-follows]').forEach(function (e) { e.lang = lang; });
    $$('[data-mn-only]').forEach(function (e) { e.hidden = lang !== 'mn'; });
    $$('[data-set-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-set-lang') === lang ? 'true' : 'false'); });
  }

  window.AXIOM_LANG = {
    get: function () { return lang; },
    onChange: function (fn) { listeners.push(fn); }
  };

  if (fromUrl) remember();
  apply();
  $$('.lang').forEach(function (g) { g.hidden = false; });      // stays hidden when scripts are off
  $$('[data-set-lang]').forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-set-lang'); if (l === lang) return;
      lang = l; remember(); apply();
      listeners.forEach(function (fn) { fn(l); });
    });
  });
})();
