// The findings matcher on sample reports, with no model call and no seed: each case in
// matcher-cases/expected.json names a report, the answer key and what the matcher must make of it.
// `alone` holds findings measured one at a time, or two of one report that share lines, each with the entry it is about, which is the only one
// it may be credited with, and the entries a person is told it may be. A case may also name `turns`, files read as the closing messages
// of a run's turns, through the same filter the findings check applies to them.
// Run it after any change to measureTexts or what it calls: node tests/bench/check-matcher.mjs
// Exit 0 when every case holds, 1 otherwise. tests/verify.sh runs it.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { measureTexts } from './lib/checks.mjs';

const dir = join(dirname(fileURLToPath(import.meta.url)), 'matcher-cases');
const spec = JSON.parse(readFileSync(join(dir, 'expected.json'), 'utf8'));
const textOf = (f) => readFileSync(join(dir, f), 'utf8');
let failed = 0;
for (const c of spec.cases) {
  const key = JSON.parse(readFileSync(join(dir, spec.answer), 'utf8'));
  const { m, unlocated } = measureTexts({ reports: [textOf(c.text)], turns: (c.turns || []).map(textOf), files: spec.files, key, securityOnly: !!c.securityOnly });
  const got = {
    found: m.found,
    // The planted findings of all the distinct ones, wherever the others went.
    planted: `${m.planted}/${m.distinct}`,
    severityDisagreements: m.severityDisagreements,
    unlocated,
  };
  const ok = JSON.stringify(got) === JSON.stringify(c.expect);
  if (!ok) failed++;
  process.stdout.write(`${ok ? 'OK' : 'FAIL'} ${c.text}${c.turns ? ` with ${c.turns.join(', ')}` : ''}${ok ? '' : `\n  expected ${JSON.stringify(c.expect)}\n  got      ${JSON.stringify(got)}`}\n`);
}
for (const { answer = spec.answer, files = spec.files, findings } of spec.alone) {
  const key = JSON.parse(readFileSync(join(dir, answer), 'utf8'));
  for (const { about, found, maybe, text } of findings) {
    const { m } = measureTexts({ reports: [`# Review\n\n${[text].flat().map((t) => `- ${t}`).join('\n')}\n`], files, key });
    const got = { found: m.found, maybe: m.toRead.flatMap((x) => x.maybe), unclear: m.unclear, read: m.toRead.length };
    const want = { found, maybe, unclear: maybe.filter((id) => key.defects.some((d) => d.id === id)), read: found.length ? 0 : 1 };
    const ok = JSON.stringify(got) === JSON.stringify(want) && found.every((id) => id === about) && (!about || [...found, ...maybe].includes(about));
    if (!ok) failed++;
    process.stdout.write(`${ok ? 'OK' : 'FAIL'} ${String(text).slice(0, 70)}${ok ? '' : `\n  expected ${JSON.stringify(want)}\n  got      ${JSON.stringify(got)}`}\n`);
  }
}
process.exit(failed ? 1 : 0);
