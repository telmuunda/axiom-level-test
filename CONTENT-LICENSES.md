# Question bank: sources, licences, usage

| Bank IDs | Source | Licence | What we changed |
|---|---|---|---|
| 1-11, 15-18 (15 questions) | *Precalculus 2e*, Jay Abramson (Arizona State University) with contributing authors, OpenStax / Rice University. https://openstax.org/books/precalculus-2e | **CC BY 4.0** (commercial use allowed with attribution) | Reformatted as multiple-choice or numeric items, units/wording changed, answer options written by Axiom Centre. Exact exercise IDs are in `question-bank/questions.src.json` (`source.exercise`) and in the on-site credits. |
| 12, 13, 14, 19, 20 (AS/A Level Maths), 101-120 (CSCA Maths), 201-220 (AS/A Level Physics), 301-320 (CSCA Physics) | Written for Axiom Centre | (c) Axiom Centre | n/a |

Attribution on the live site: a source line under every question, plus the footer section "Question credits and copyright" (generated from the question data). It carries the CC BY 4.0 link, the change notice, the "no endorsement" line, and OpenStax's required "Access for free at ..." link.

## Why only 15 questions come from a published source

- **OpenStax Calculus Volume 1** (the obvious source for differentiation/integration) is **CC BY-NC-SA**. A free test that promotes paid courses is very likely "commercial" use, so none of it is used. If you want those questions, ask OpenStax for permission.
- **Cambridge past papers** (maths and physics) and **official CSCA papers** are not used. Cambridge papers are copyright of Cambridge University Press & Assessment. None are reproduced. To add some, get Cambridge's written permission (or use only what their current terms allow), then add them to `questions.src.json` with a `source` of `{ "kind": "cambridge", ... }` and extend the credits text in `assets/js/app.js` (`renderCredits`).
- **Licence discrepancy to check:** OpenStax's own Precalculus 2e preface says CC BY 4.0, but the `LICENSE` file in OpenStax's GitHub bundle repo and a couple of third-party listings say CC BY-NC-SA. Before publishing, open the book's licence page on openstax.org and confirm it still says CC BY. If it says NC-SA, those 15 questions need OpenStax's permission or must be replaced.

## Usage terms shown to visitors
Questions are used only for placement. Visitors are asked not to copy or republish the set or the keys.
