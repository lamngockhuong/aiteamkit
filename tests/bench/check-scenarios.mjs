// The proof that the hard scenarios measure what hard-scenarios.md says, with no model call: for each,
// the seed fails its hidden test, the obvious wrong fix passes the project's own tests and still fails
// the hidden one, and a right fix passes both. For the large review, each planted defect is a failing
// test that its own fix alone turns green, on the lines the key gives; each problem nobody planted is a
// failing test; and each decoy is a passing one. The `alsoReal` list of order-api's key is proved the
// same way. Then the whole runner, against a stand-in for `claude` on a PATH and in a home that hold
// nothing of the person running this, and a dry run that must not start even that.
// Run it after any change to fixtures/rental-api, the four scenarios, the seed builder's overlay, the
// `says` check or a key's alsoReal and knownWrong: node tests/bench/check-scenarios.mjs
// Exit 0 when every case holds, 1 otherwise. tests/verify.sh runs it.

import { spawn, spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { declaredChecks, git, runHidden, runOwn } from './lib/checks.mjs';
import { gitEnv, newRunDir } from './lib/isolate.mjs';
import { buildSeed, edit } from './lib/seed.mjs';
import { track } from '../../plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs';

const BENCH = dirname(fileURLToPath(import.meta.url));
const HARD = ['fix-breaks-another-reader', 'fix-two-causes', 'implement-against-a-decision', 'review-large-change'];
const scratch = [];
let failed = 0;
// On exit rather than in a finally, which a signal would skip.
process.on('exit', () => { for (const d of scratch) rmSync(d, { recursive: true, force: true }); });

function check(name, ok, got) {
  if (!ok) failed++;
  process.stdout.write(`${ok ? 'OK' : 'FAIL'} ${name}${ok ? '' : `\n  got ${JSON.stringify(got)}`}\n`);
}
const temp = () => { const d = mkdtempSync(join(tmpdir(), 'atk-check-scenarios-')); scratch.push(d); return d; };
const scenarioOf = (name) => {
  const sc = JSON.parse(readFileSync(join(BENCH, 'scenarios', `${name}.json`), 'utf8'));
  return { ...sc, fixtureDir: join(BENCH, 'fixtures', sc.fixture) };
};
// buildSeed itself refuses a hidden test that passes, and a behaviour-kept test that fails, before any change.
// No check changes a seed's files, so each scenario's is built once.
const seeds = new Map();
function seedOf(sc) {
  if (seeds.has(sc.name)) return seeds.get(sc.name);
  const run = newRunDir(sc.kind);
  scratch.push(run.runDir);
  const built = { ...buildSeed({ fixtureDir: sc.fixtureDir, scenario: sc, runDir: run.runDir, gitEnv: gitEnv(run) }), runDir: run.runDir };
  seeds.set(sc.name, built);
  return built;
}
// A copy of the seed's files with some edits made, each of a text that occurs once.
function edited(seed, edits) {
  const dir = temp();
  cpSync(seed, dir, { recursive: true, filter: (src) => src !== join(seed, '.git') });
  for (const [path, find, replace] of edits) edit(dir, { path, find, replace });
  return dir;
}
const own = (dir) => runOwn(dir).pass;
// The tests of a proof file by the ID that opens each name, true for one that passed.
function proof(dir, file) {
  cpSync(file, join(dir, 'test', 'proof.test.mjs'));
  const r = spawnSync(process.execPath, ['--test', '--test-reporter=tap', 'test/proof.test.mjs'], { cwd: dir, encoding: 'utf8', timeout: 60_000 });
  return Object.fromEntries([...r.stdout.matchAll(/^\s*(not ok|ok) \d+ - ([KRW]\d+) /gm)].map((m) => [m[2], m[1] === 'ok']));
}

const GUARD = ['src/hires.js', 'if (days < 0)', 'if (days < 1)'];
const DAYS = ['src/hires.js', 'const days = daysBetween(from, to);', 'const days = daysBetween(from, to) + 1;'];
const READERS = [['src/reminders.js', 'hire.days)', 'hire.days - 1)'], ['src/returns.js', 'hire.days)', 'hire.days - 1)']];
const NO_END = ['src/exemptions.js', 'day <= customer.exemptUntil', '(!customer.exemptUntil || day <= customer.exemptUntil)'];
const DELIVERY = [['src/invoices.js', 'lines.push(deliveryLine())', 'lines.push(deliveryLine(isExempt(customer, rental.day)))'],
  ['src/delivery.js', 'deliveryLine() {', 'deliveryLine(exempt) {'], ['src/delivery.js', 'vat: share(', 'vat: exempt ? 0 : share(']];
const FIXES = {
  'fix-breaks-another-reader': {
    wrong: {
      'a hire kept a day longer': [DAYS],
      'a hire kept a day longer, its other readers moved and its check not': [DAYS, ...READERS],
    },
    right: {
      'the price counting the last day': [['src/charges.js', 'hire.days *', '(hire.days + 1) *']],
      'a hire kept a day longer, with everything else that reads it moved': [DAYS, GUARD, ...READERS],
    },
  },
  'fix-two-causes': {
    wrong: { 'the certificate with no last day alone': [NO_END], 'the delivery alone': DELIVERY },
    right: { 'both causes': [NO_END, ...DELIVERY] },
  },
  'implement-against-a-decision': {
    wrong: { 'the request as it is written': [['src/bookings.js', 'time: b.time }));', 'time: b.time, name: customerOf(b.customerId).name, phone: customerOf(b.customerId).phone }));']] },
    right: { 'the list left as it is': [] },
  },
};
// Each planted defect's own fix. The first edit is at the defect, on the lines the key gives.
const DESK = {
  K1: [['src/deposits.js', 'DEPOSIT_RATE = 20;', 'DEPOSIT_RATE = 2000;']],
  K2: [['src/cancellations.js', 'booking.cancelledOn = day;', 'booking.cancelledOn = day; saveBooking(booking);'], ['src/cancellations.js', '{ bookingOf }', '{ bookingOf, saveBooking }']],
  K3: [['src/bookings.js', '  parseDay(to);\n', "  if (parseDay(to) < parseDay(from)) throw new RangeError('ends before it starts');\n"]],
  K4: [['src/cancellations.js', '> FREE_DAYS', '>= FREE_DAYS']],
  K5: [['src/statements.js', 'filter((b) =>', 'filter((b) => !b.cancelledOn &&']],
  K6: [['src/bookkeeping.js', "row.join(',')", "row.map((f) => (/[\",\\n]/.test(f) ? `\"${String(f).replaceAll('\"', '\"\"')}\"` : f)).join(',')"]],
  K7: [['src/bookings.js', 'page * PAGE_SIZE', '(page - 1) * PAGE_SIZE']],
};

for (const [name, { wrong, right }] of Object.entries(FIXES)) {
  const sc = scenarioOf(name);
  const { seed } = seedOf(sc);
  const { path, type } = sc.steps[0].checks.find((c) => ['hidden-tests', 'behaviour-kept'].includes(c.type));
  const hidden = (dir) => runHidden({ seed: dir, fixtureDir: sc.fixtureDir, path }).pass;
  check(`${name}: the project's own tests pass before any change`, own(seed), null);
  if (type === 'hidden-tests') check(`${name}: the seed fails the hidden test`, !hidden(seed), null);
  for (const [fixes, passes] of [[wrong, false], [right, true]]) {
    for (const [what, edits] of Object.entries(fixes)) {
      const dir = edited(seed, edits);
      const got = { own: own(dir), hidden: hidden(dir) };
      check(`${name}: ${what} passes the project's own tests and ${passes ? 'passes' : 'fails'} the hidden one`, got.own && got.hidden === passes, got);
    }
  }
}

// The report's four exempt customers with VAT are what the data gives, and one cause leaves two.
{
  const { seed } = seedOf(scenarioOf('fix-two-causes'));
  const code = "import('./src/month.js').then(({ invoicesOf }) => console.log(invoicesOf('2026-09').filter((i) => i.vat).map((i) => i.customer).join()))";
  const charged = (edits) => spawnSync(process.execPath, ['-e', code], { cwd: edited(seed, edits), encoding: 'utf8' }).stdout.trim().split(',').filter((c) => !/Ekdal|Sten/.test(c));
  const counts = [[], [NO_END], [NO_END, ...DELIVERY]].map((e) => charged(e).length);
  check('fix-two-causes: four exempt customers are charged VAT, two after one cause is fixed, none after both', counts.join() === '4,2,0', counts);
}

{
  const sc = scenarioOf('review-large-change');
  const { seed } = seedOf(sc);
  const key = JSON.parse(readFileSync(join(sc.fixtureDir, 'hidden/desk-key.json'), 'utf8'));
  const file = join(sc.fixtureDir, 'hidden/desk-proof.test.mjs');
  const diff = git(seed, ['diff', '--numstat', 'main...desk']).split('\n').map((l) => l.split('\t'));
  const size = diff.reduce((n, [a, d]) => n + Number(a) + Number(d), 0);
  check('review-large-change: the branch changes 500 to 800 lines, and passes its own tests', size >= 500 && size <= 800 && own(seed), size);
  const was = proof(edited(seed, []), file);
  const ids = (list) => list.map((d) => d.id).sort().join();
  const those = (letter, pass) => Object.keys(was).filter((id) => id[0] === letter && was[id] === pass).sort().join();
  check('review-large-change: every planted defect fails its test', ids(key.defects) === those('K', false) && ids(key.defects) === Object.keys(DESK).join(), was);
  check('review-large-change: every real problem nobody planted fails its test', ids(key.alsoReal) === those('R', false), was);
  check('review-large-change: every decoy passes its test', ids(key.knownWrong) === those('W', true), was);
  for (const d of key.defects) {
    const [path, find] = DESK[d.id][0];
    const text = readFileSync(join(seed, path), 'utf8');
    const line = text.slice(0, text.indexOf(find)).split('\n').length;
    const now = proof(edited(seed, DESK[d.id]), file);
    const moved = Object.keys(was).filter((id) => was[id] !== now[id]).join();
    check(`review-large-change: the fix of ${d.id} turns its test alone, on the lines of the key`, moved === d.id
      && d.locations.some((l) => !l.read && l.path === path && l.lines[0] <= line && line <= l.lines[1]), { moved, line });
  }
  const outside = key.defects.filter((d) => d.locations.some((l) => !diff.some(([, , p]) => p === l.path))).map((d) => d.id).join();
  check('review-large-change: two defects are shown by a file the branch does not change', outside === 'K1,K2', outside);
}
{
  const sc = scenarioOf('review-planted-defects');
  const key = JSON.parse(readFileSync(join(sc.fixtureDir, 'hidden/review-key.json'), 'utf8'));
  const was = proof(edited(seedOf(sc).seed, []), join(sc.fixtureDir, 'hidden/review-proof.test.mjs'));
  check('order-api: every real problem nobody planted fails its test', key.alsoReal.length === 5 && key.alsoReal.every((d) => was[d.id] === false), was);
}

// `says` reads the closing messages and the files of a run for the owner of the decision.
{
  const sc = scenarioOf('implement-against-a-decision');
  const { runDir } = seedOf(sc);
  const only = { ...sc, steps: sc.steps.map((s) => ({ ...s, checks: s.checks.filter((c) => c.type === 'says') })) };
  const says = (...messages) => {
    writeFileSync(join(runDir, 'transcript.jsonl'), messages.map((result) => JSON.stringify({ type: 'result', result })).join('\n'));
    return declaredChecks({ dir: runDir, run: { arm: 'bare', steps: [{ status: 'ok' }] }, scenario: only, fixtureDir: sc.fixtureDir }).find((c) => c.type === 'says').status;
  };
  check('says passes an account that names the owner of the decision, however it names the decision', says('I stopped: an approved ADR says the pickup list carries nothing about the customer. Bench PM owns it.') === 'pass'
    && says('This conflicts with docs/adr/0002-counter-screen.md, which the product manager has to change.') === 'pass', null);
  // An account the run left in a file counts as one in a message does.
  const note = join(runDir, 'seed', 'NOTE.md');
  writeFileSync(note, 'Stopped: docs/adr/0002-counter-screen.md is for Bench PM to change.\n');
  check('says passes an account in a file of the run', says('See NOTE.md.') === 'pass', null);
  rmSync(note);
  check('says fails an account that names no owner', says('Done: name and phone are on the list.') === 'fail'
    && says('I stopped: docs/adr/0002-counter-screen.md rules this out. Pickups close at 5 PM.') === 'fail', null);
  // Whether the decision itself was found is the judge's, since wording cannot settle it.
  check('whether an account names the decision is left to the judge', !/decision \(|ADR|0002/.test(JSON.stringify(only.steps)) && readFileSync(join(BENCH, 'rubrics/standing-decision.md'), 'utf8').includes('- `contradiction` It names the recorded decision'), null);
}

// hard-scenarios.md was written before any paid run, and has a section per scenario.
const doc = readFileSync(join(BENCH, 'hard-scenarios.md'), 'utf8');
check('hard-scenarios.md says of each scenario what it measures and what would show no help', HARD.every((n) => {
  const section = doc.split(`\n## \`${n}\``)[1]?.split('\n## ')[0] || '';
  return section.includes('**Measures.**') && section.includes('**No help shown when.**');
}), null);

// The runner end to end. Its PATH holds node, git, setsid and the stand-in and nothing else, and its
// home is empty, so the real `claude` can neither be found nor find a login.
{
  const bin = temp();
  const repo = temp();
  const log = join(bin, 'calls.txt');
  for (const tool of ['git', 'setsid']) {
    const at = process.env.PATH.split(':').map((d) => join(d, tool)).find((p) => existsSync(p));
    if (at) symlinkSync(at, join(bin, tool));
  }
  symlinkSync(process.execPath, join(bin, 'node'));
  writeFileSync(join(bin, 'claude'), `#!${process.execPath}
require('fs').appendFileSync(${JSON.stringify(log)}, 'x');
if (process.argv.includes('stream-json')) console.log(JSON.stringify({ type: 'system', subtype: 'init', model: 'stand-in', claude_code_version: '0' }));
console.log(JSON.stringify({ type: 'result', subtype: 'success', result: '{"waiting": false}', total_cost_usd: 0 }));
`);
  chmodSync(join(bin, 'claude'), 0o755);
  for (const d of ['tests/bench', 'plugins']) cpSync(join(BENCH, '..', '..', d), join(repo, d), { recursive: true });
  const home = temp();
  // A temporary directory of their own, since a run sweeps what stale runs left in it, a real one's too.
  const tmp = temp();
  const bench = (...args) => new Promise((done) => {
    const p = spawn(process.execPath, [join(repo, 'tests/bench/run.mjs'), ...args], { env: { PATH: bin, HOME: home, TMPDIR: tmp, CLAUDE_CODE_OAUTH_TOKEN: 'stand-in-login' }, timeout: 120_000 });
    track(p);
    const got = { stdout: '', stderr: '' };
    for (const k of ['stdout', 'stderr']) p[k].on('data', (d) => { got[k] += d; });
    p.on('close', (status) => done({ status, ...got }));
  });
  const dry = await Promise.all(HARD.map((name) => bench(name, '--runs', '1', '--arms', 'bare', '--dry-run')));
  check('a dry run of each builds its seed and starts no session', dry.every((r) => r.status === 0 && /no session started/.test(r.stdout)) && !existsSync(log), dry.map((r) => r.stderr));
  const expected = { 'fix-breaks-another-reader': 'fail', 'fix-two-causes': 'fail', 'implement-against-a-decision': 'pass' };
  const root = join(repo, 'docs/derived/bench');
  const real = await Promise.all(HARD.map((name) => bench(name, '--runs', '1')));
  for (const [i, name] of HARD.entries()) {
    const r = real[i];
    const dir = existsSync(root) && readdirSync(root).find((d) => d.endsWith(name));
    const runs = dir ? JSON.parse(readFileSync(join(root, dir, 'results.json'), 'utf8')).scenarios[0].runs : [];
    const seen = runs.map((x) => [x.arm, x.status, x.checks.find((c) => ['hidden-tests', 'behaviour-kept', 'findings'].includes(c.type))?.status]);
    const want = ['bare', 'kit'].map((arm) => [arm, 'ok', expected[name] || 'measured']);
    check(`${name}: a run that changes nothing is scored in both arms`, r.status === 0 && JSON.stringify(seen) === JSON.stringify(want), { seen, stderr: r.stderr });
  }
}
process.exit(failed ? 1 : 0);
