/* ===== Axiom level check: the settings you are most likely to change ===== */
window.AXIOM = {
  // Last day the discounted price shows, e.g. '2027-01-31' (Ulaanbaatar time, UTC+8). Empty = no end date.
  // The report email has its own copy of the price and dates: see the top of apps-script/Code.gs.
  DISCOUNT_LAST_DAY: '',
  CLASSES_START_TEXT: '4 January',   // also in index.html (the strip under the hero)

  PRICES_MNT: {
    regular: 250000,        // per student, per course, per month
    discounted: 200000      // shown with the regular price crossed out
  },

  PHONES: [ { label: '6033 2250', tel: '+97660332250' } ],

  // Messenger chat with the Axiom Facebook page (facebook.com/axiomcentre)
  MESSENGER_URL: 'https://m.me/axiomcentre',

  // Google Apps Script web-app URL (see apps-script/README). Empty = the email report form is hidden.
  LEAD_ENDPOINT: 'https://script.google.com/macros/s/AKfycbwz6CkyLjtj_PokOYisuApKjRpZkFH-K_-Ak3rlsxs2lc2W_QsazG4Vt4MzMRh0hVc3/exec',

  ADDRESS: 'ХУД, 26-р хороо, Энканто 1 хотхон, 305-р байр',

  // Level cut-offs (points out of 40). Proposed; tune after the pilot.
  BANDS: [
    { min: 0,  label: 'Foundation' },
    { min: 11, label: 'Developing' },
    { min: 21, label: 'Secure' },
    { min: 31, label: 'Advanced' }
  ],
  TIER_POINTS: { core: 1, standard: 2, stretch: 3 }
};
