/* ===== Axiom level check: the settings you are most likely to change ===== */
window.AXIOM = {
  // Price block flips automatically. Last day the early-bird price shows (Ulaanbaatar time, UTC+8).
  EARLY_BIRD_LAST_DAY: '2026-12-22',
  CLASSES_START_TEXT: '21 December',

  PRICES_MNT: {
    regular: 300000,        // per student, per course, per month
    early: 250000,          // until EARLY_BIRD_LAST_DAY
    twoCourses: 375000,     // early-bird only: one student, two courses, per month
    friends2: 225000,       // early-bird only: each, for 2 friends
    friends3: 200000        // early-bird only: each, for 3 friends
  },

  PHONES: [ { label: '8966 0011', tel: '+97689660011' }, { label: '6048 1054', tel: '+97660481054' } ],

  // TODO(owner): replace with the Axiom Facebook page username, e.g. https://m.me/axiomcentre
  MESSENGER_URL: 'https://m.me/REPLACE_WITH_AXIOM_PAGE_USERNAME',

  // TODO(owner): paste the Google Apps Script web-app URL (see apps-script/README). Empty = leads are kept on the device only.
  LEAD_ENDPOINT: '',

  ADDRESS: 'БЗД, 26-р хороо, Энканто 1 хотхон, 305-р байр',

  // Level cut-offs (points out of 40). Proposed; tune after the pilot.
  BANDS: [
    { min: 0,  label: 'Foundation' },
    { min: 11, label: 'Developing' },
    { min: 21, label: 'Secure' },
    { min: 31, label: 'Advanced' }
  ],
  TIER_POINTS: { core: 1, standard: 2, stretch: 3 }
};
