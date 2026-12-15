# axiom-level-test

Axiom Centre's free, mobile-first maths level check: a parent taps a Facebook link, the student answers 20 questions on a phone, and the parent gets a level band, topic breakdown, recommended class and price, then messages, calls or leaves an email address to get the report.

- **Intro / landing = Mongolian** (for the parent). **Everything else = English.** The consent line has a short Mongolian translation under it (remove the `.mn-line` span in `index.html` if you want English only).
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
3. Set an absolute `og:image` URL in `index.html` (`https://<you>.github.io/axiom-level-test/assets/img/og-v2.png`) so Facebook previews work.
4. Native-speaker read of every Mongolian line in `index.html` (intro, notes, resume button, consent translation).
5. Test the real link from a Facebook post on two Android phones and one iPhone.
6. Confirm the OpenStax licence (see `CONTENT-LICENSES.md`), and which Mongolian privacy obligations apply to storing a parent's email and a minor's answers.
7. Pilot with 5 to 10 students, then tune the band cut-offs in `config.js`.

## How it works

| Need | Where |
|---|---|
| Price block flips on its own | `EARLY_BIRD_LAST_DAY` and `PRICES_MNT` in `assets/js/config.js` (shows early-bird through 22 Dec, regular from 23 Dec, Ulaanbaatar time). Test a date with `?today=2026-12-23`. |
| Level bands and weights | `BANDS`, `TIER_POINTS` in config. 6 core (1 pt), 8 standard (2), 6 stretch (3) = 40. |
| Routing | First 6 core questions fixed. Core score 5-6 interleaves harder questions earlier; 0-2 puts all standard questions before stretch (with a "skipping is normal" note). All 20 are always asked, so the 40-point scale is the same for everyone. |
| Pause and resume | Answers saved to `localStorage` after every question; reload shows a Mongolian "continue" button. Soft timer only, no cut-off; the clock pauses when the tab is hidden. |
| Scoring | Answer keys are SHA-256 hashes (`data/questions.json`), so no key is readable in the page. Honest limit: with 4 options, a determined student could brute-force a hash. It stops casual peeking, not a coder. |
| Leads | Email is validated. Honeypot field. Sent to the Apps Script, which writes the Google Sheet, emails the report to the parent and notifies the owner. Failed sends are retried from an on-device outbox. |
| Events | page_view, start, track_chosen, q_answered, completed, email_left, messenger_tap, call_tap, each tagged with the post's `?c=` tag. No personal data in events. |
| Time per question | Recorded for the teacher in the lead row. Never shown to the parent or student. |
| Messenger button | Copies a ready-made summary message to the clipboard and opens the page chat with a `ref` tag (m.me links cannot pre-fill text). |

## Editing the question bank (F11)

1. Edit `scripts/author_questions.py`. Each question's truth is **computed with sympy from the stem**; the correct option is found by matching, and the script fails unless exactly one option matches. That is the second-solver check.
2. `pip install sympy && npm run questions` regenerates `question-bank/questions.src.json` and the hashed `data/questions.json`.
3. Commit and push.

**CSCA:** edit `question-bank/csca.src.json` (kept out of git: it holds plain answers, so back it up), then run `node scripts/build-questions.mjs csca`. That step only hashes the answers; check them by hand.

Maths is typed as LaTeX between `$...$`. `**bold**` is supported.

## Known gaps vs the requirements PDF

- **CSCA Maths**: 20 original questions in `data/questions-csca.json`. Not covered yet: normal distribution, ellipse/hyperbola/parabola, power and logarithmic functions. Shares the AS/A band cut-offs; pilot before relying on them.
- **Mongolian-only (PDF) vs English test (this brief)**: followed this brief. Only the intro and the consent translation are Mongolian.
- **Not built**: the Messenger notification channel (email + Sheet only), F14 second question variants, a human-reviewed native-speaker pass, the pilot.
- **Price conflict to resolve**: the project context lists the in-person maths course at 450,000 MNT/month; the requirements PDF says 300,000 regular / 250,000 early-bird per course per month. The site uses the PDF. Change `PRICES_MNT` if that is wrong.
