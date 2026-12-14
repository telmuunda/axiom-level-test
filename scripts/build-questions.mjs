// Turns question-bank/questions.src.json (plain answers) into data/questions.json
// (hashed answer keys - the page never contains a readable answer).
// Run:  node scripts/build-questions.mjs        (AS/A Level)
//       node scripts/build-questions.mjs csca   (CSCA)
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const PEPPER = 'axiom-level-test/v1';           // change to rotate all keys
const csca = process.argv[2] === 'csca';
const IN = csca ? 'question-bank/csca.src.json' : 'question-bank/questions.src.json';
const OUT = csca ? 'data/questions-csca.json' : 'data/questions.json';
const src = JSON.parse(readFileSync(IN, 'utf8'));

const canonNum = (v) => String(Math.round(Number(v) * 1e6) / 1e6);
const sha = (s) => createHash('sha256').update(s).digest('hex');

const out = {
  version: 1,
  pepper: PEPPER,
  questions: src.map((q) => {
    const canon = q.kind === 'num' ? canonNum(eval(String(q.answer).replace(/[^0-9+\-*/().]/g, ''))) : String(q.answer);
    const rec = {
      id: q.id, track: q.track, tier: q.tier, topic: q.topic, kind: q.kind,
      stem: q.stem, source: q.source, h: sha(`${PEPPER}|${q.id}|${canon}`),
    };
    if (q.options) rec.options = q.options;
    return rec;
  }),
};
writeFileSync(OUT, JSON.stringify(out));
console.log(`wrote ${OUT} (${out.questions.length} questions)`);
