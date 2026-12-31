# axiom-level-test

Axiom Centre's free, mobile-first maths and physics level checks, made for students: pick a test, answer 20 questions on a phone, see your level and which topics to practise first, then share the test or follow the page. Information about the paid classes is on its own page, `course.html`.

| Test | Link | Data | Questions |
|---|---|---|---|
| AS / A Level Maths (9709) | `/?t=asa` | `data/questions.json` | 1-20 |
| AS / A Level Physics (9702) | `/?t=asap` | `data/questions-asa-physics.json` | 201-220 |
| CSCA Maths | `/?t=csca` | `data/questions-csca.json` | 101-120 |
| CSCA Physics | `/?t=cscap` | `data/questions-csca-physics.json` | 301-320 |

Each link opens that test directly; add `&c=<post-tag>` to see which post it came from.

- **Landing page and course page = Mongolian, with an MN / EN toggle. Tests and results = English.** Mongolian text is in the HTML; its English version is in `assets/js/i18n.js`, matched by `data-en` keys (start date and address: `config.js`). Mongolian shows first; the choice is remembered on the device, and `?lang=en` in a link opens the page in English.
- Static site: HTML, CSS, vanilla JS, self-hosted fonts and KaTeX. No build step to run. First load about 200 KB.
- Brand taken from the Axiom sample poster: charcoal `#1b1b1b`, paper `#efeeea`, orange `#ff8850`, Bebas Neue + Montserrat, wave-line motif.

## Put it on GitHub and GitHub Pages

```bash
cd axiom-level-test                       # already `git init`-ed and committed
gh repo create axiom-level-test --public --source=. --remote=origin --push
# (or create an empty repo on github.com and: git remote add origin <url> && git push -u origin main)
```
Then **Settings → Pages → Deploy from a branch → `main` / root**. Your link will be `https://<your-github-name>.github.io/axiom-level-test/`.
Use a post tag per ad: `.../axiom-level-test/?c=mistake-clinic` (letters, numbers, `-`, `_` only; no personal data in links).

Public repo note: `question-bank/questions.src.json` holds the plain answers. The live page only has hashed keys, but a public repo exposes the source file. If students may find it, use a private repo (Pages from a private repo needs a paid GitHub plan) or delete that file from the public repo and keep it elsewhere.

## Before the link goes into a post (checklist)

1. `assets/js/config.js`: set `MESSENGER_URL` (the Axiom page's m.me link) and `LEAD_ENDPOINT` (see `apps-script/README.md`). Until `LEAD_ENDPOINT` is set, the email report form is hidden.
2. `apps-script/Code.gs`: set `OWNER_EMAIL`. Run `selfTest`.
3. Set an absolute `og:image` URL in `index.html` (`https://<you>.github.io/axiom-level-test/assets/img/og-v4.png`) so Facebook previews work.
4. Native-speaker read of every Mongolian line in `index.html` and `course.html`.
5. Test the real link from a Facebook post on two Android phones and one iPhone.
6. Confirm the OpenStax licence (see `CONTENT-LICENSES.md`), and which Mongolian privacy obligations apply to storing an email address and a minor's answers.
7. Pilot each test with 5 to 10 students, then tune the band cut-offs in `config.js`.
8. After publishing the new `Code.gs`, add `'asap'` and `'cscap'` to `REPORT_EMAIL_TRACKS` in `config.js`. Until then the email form stays hidden on the physics tests, because the old script would label them as maths.

## How it works

| Need | Where |
|---|---|
| Price and discount | `PRICES_MNT` and `DISCOUNT_LAST_DAY` in `assets/js/config.js`. Shown on `course.html` only. Empty date = the discount has no end date. With a date set, the regular price shows from the next day (Ulaanbaatar time); test with `course.html?today=2027-02-01`. |
| Report email | `apps-script/Code.gs`: level, topics, what to practise next, and a link to `course.html` (no price in the email). After a change, publish a new version of the Apps Script (see `apps-script/README.md`). |
| Sharing and following | The results page shares a link to the same test with `?c=share`. Page links: `FACEBOOK_URL` and `INSTAGRAM_URL` in config. |
| Level bands and weights | `BANDS`, `TIER_POINTS` in config. 6 core (1 pt), 8 standard (2), 6 stretch (3) = 40. |
| Routing | First 6 core questions fixed. Core score 5-6 interleaves harder questions earlier; 0-2 puts all standard questions before stretch (with a "skipping is normal" note). All 20 are always asked, so the 40-point scale is the same for everyone. |
| Pause and resume | Answers saved to `localStorage` after every question; reload shows a "continue" button in the page language. Soft timer only, no cut-off; the clock pauses when the tab is hidden. |
| Scoring | Answer keys are SHA-256 hashes (in `data/`), so no key is readable in the page. Honest limit: with 4 options, a determined student could brute-force a hash. It stops casual peeking, not a coder. |
| Leads | Email is validated. Honeypot field. Sent to the Apps Script, which writes the Google Sheet, emails the report to that address and notifies the owner. Failed sends are retried from an on-device outbox. |
| Events | page_view, start, track_chosen, q_answered, completed, email_left, share_tap, follow_tap, course_tap, messenger_tap, call_tap, each tagged with the post's `?c=` tag. No personal data in events. |
| Time per question | Recorded for the teacher in the lead row. Never shown to the student. |
| Messenger button (course page) | Copies a ready-made summary message to the clipboard and opens the page chat with a `ref` tag (m.me links cannot pre-fill text). |

## Editing the question bank (F11)

1. Edit `scripts/author_questions.py`. Each question's truth is **computed with sympy from the stem**; the correct option is found by matching, and the script fails unless exactly one option matches. That is the second-solver check.
2. `pip install sympy && npm run questions` regenerates `question-bank/questions.src.json` and the hashed `data/questions.json`.
3. Commit and push.

**CSCA Maths:** edit `question-bank/csca.src.json` (kept out of git: it holds plain answers, so back it up), then run `node scripts/build-questions.mjs csca`. That step only hashes the answers; check them by hand.

**Both physics tests:** edit `question-bank/author_physics.py` (also kept out of git: back it up). Every answer is computed twice, by two different routes, and the script stops unless both agree and exactly one option matches. Then run:

```bash
python3 question-bank/author_physics.py
node scripts/build-questions.mjs asap
node scripts/build-questions.mjs cscap
```

Maths is typed as LaTeX between `$...$`. `**bold**` is supported.

## Known gaps vs the requirements PDF

- **Physics tests**: 40 original questions. Topic coverage follows general knowledge of the 9702 syllabus and third-party summaries of the CSCA physics outline; neither official document was checked. Have a physics teacher review them and pilot before relying on the bands.
- **CSCA Maths**: 20 original questions in `data/questions-csca.json`. Not covered yet: normal distribution, ellipse/hyperbola/parabola, power and logarithmic functions. Shares the AS/A band cut-offs; pilot before relying on them.
- **Mongolian-only (PDF) vs English test (this brief)**: followed this brief. Only the landing page, the course page and the consent translation are Mongolian.
- **Not built**: the Messenger notification channel (email + Sheet only), F14 second question variants, a human-reviewed native-speaker pass, the pilot.
