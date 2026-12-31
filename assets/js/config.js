/* ===== Axiom level check: the settings you are most likely to change ===== */
window.AXIOM = {
  // Public address of this site (used in the links students share). Keep the slash at the end.
  SITE_URL: 'https://telmuunda.github.io/axiom-level-test/',

  FACEBOOK_URL: 'https://www.facebook.com/axiomcentre',
  INSTAGRAM_URL: 'https://www.instagram.com/axiomcentre_/',

  // Google Apps Script web-app URL (see apps-script/README). Empty = the email report form is hidden.
  LEAD_ENDPOINT: 'https://script.google.com/macros/s/AKfycbwz6CkyLjtj_PokOYisuApKjRpZkFH-K_-Ak3rlsxs2lc2W_QsazG4Vt4MzMRh0hVc3/exec',
  // Tests that offer the email report. The script published before January 2027 knows only the maths topics,
  // so add 'asap' and 'cscap' (physics) here only AFTER publishing the new apps-script/Code.gs.
  REPORT_EMAIL_TRACKS: ['asa', 'csca'],

  /* ----- course page (course.html) ----- */
  CLASSES_START_TEXT: '1-р сарын 4',
  CLASSES_START_TEXT_EN: '4 January',
  // Last day the discounted price shows, e.g. '2027-01-31' (Ulaanbaatar time, UTC+8). Empty = no end date.
  DISCOUNT_LAST_DAY: '',
  PRICES_MNT: {
    regular: 250000,        // per student, per course, per month
    discounted: 200000      // shown with the regular price crossed out
  },
  PHONES: [ { label: '6033 2250', tel: '+97660332250' } ],
  // Messenger chat with the Axiom Facebook page (facebook.com/axiomcentre)
  MESSENGER_URL: 'https://m.me/axiomcentre',
  ADDRESS: 'ХУД, 26-р хороо, Энканто 1 хотхон, 305-р байр',
  ADDRESS_EN: 'Building 305, Encanto 1 residential complex, 26th khoroo, Khan-Uul District, Ulaanbaatar',

  // Level cut-offs (points out of 40). Proposed; tune after the pilot.
  BANDS: [
    { min: 0,  label: 'Foundation' },
    { min: 11, label: 'Developing' },
    { min: 21, label: 'Secure' },
    { min: 31, label: 'Advanced' }
  ],
  TIER_POINTS: { core: 1, standard: 2, stretch: 3 }
};
