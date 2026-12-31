// Turns the plain-answer files in question-bank/ into the hashed files in data/
// (the page never contains a readable answer).
// Run:  node scripts/build-questions.mjs <track>     track = asa | csca | asap | cscap
//       asa = AS/A Level Maths, csca = CSCA Maths, asap = AS/A Level Physics, cscap = CSCA Physics
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const PEPPER = 'axiom-level-test/v1';           // change to rotate all keys
const FILES = {
  asa:   ['question-bank/questions.src.json',    'data/questions.json'],
  csca:  ['question-bank/csca.src.json',         'data/questions-csca.json'],
  asap:  ['question-bank/asa-physics.src.json',  'data/questions-asa-physics.json'],
  cscap: ['question-bank/csca-physics.src.json', 'data/questions-csca-physics.json'],
};
const track = process.argv[2] || 'asa';
if (!FILES[track]) { console.error(`unknown track "${track}", use: ${Object.keys(FILES).join(', ')}`); process.exit(1); }
const [IN, OUT] = FILES[track];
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
