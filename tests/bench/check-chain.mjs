// The runner's chain machinery on a seed built here, with no model call: the approval between steps
// and what the gates make of it, the scan before each commit and the names of new records, `{path:<glob>}` in a prompt, the step-scoped `scope`, a step's files
// kept as it left them, whether a chain's rubric is judged, a step that never ran, the report's rows
// per step, the seed's branch filter and its two refusals, and a findings check on each of two steps,
// with its fallback to the step's own last message and the report's findings rows and missed defects,
// the last message a chain kept before steps had their own gives each step, and the answer keys a
// recheck reports as changed. Then the conditions of a run: the --effort flag, the flags and the models
// of a session, a helper call and a whole run against a stand-in for `claude`, the dry run's estimate, and what the
// report says of them, for a result kept before they were recorded included. Then the secret scan
// each arm is granted, by the guard and by a rule. Then the lines the runner
// prints on standard error while it works, against a stand-in too. Last, what a session cost, in one call
// and through the whole runner: the stand-ins report running totals as Claude Code does.
// Each case writes into the seed what a session would have, then reads it back the way --recheck does.
// Run it after any change to approve, resolvePaths, snapshot, changedSince, keepStep, buildSeed,
// stepFiles, rubricJudged, declaredChecks, findingsCheck, lastTextOf, changedKeys or the report's step
// and findings rows, parseArgs, turn, helper, cost.mjs, traceCheck, commitScanCheck, commitsCheck, runOne, worstCase, progress.mjs or the report's conditions: node tests/bench/check-chain.mjs
// Exit 0 when every case holds, 1 otherwise.

import { spawnSync } from 'node:child_process';
import { chmodSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { homedir, tmpdir } from 'node:os';
import { delimiter, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { changedKeys, declaredChecks, gateChecks, git, lastTextOf, rubricJudged, snapshot, tips } from './lib/checks.mjs';
import { EFFORTS, parseArgs } from './lib/cli.mjs';
import { worstCase } from './lib/estimate.mjs';
import { gitEnv, newRunDir } from './lib/isolate.mjs';
import { material } from './lib/judge.mjs';
import { render } from './lib/report.mjs';
import { helper, readStream, turn } from './lib/session.mjs';
import { afterStep, approve, approveOnRecord, buildSeed, keepResults, keepStep, resolvePaths } from './lib/seed.mjs';

const BENCH = dirname(fileURLToPath(import.meta.url));
const scenario = { ...JSON.parse(readFileSync(join(BENCH, 'scenarios', 'chain-intake-to-implement.json'), 'utf8')), fixtureDir: join(BENCH, 'fixtures', 'order-api') };
const REQ = 'docs/records/requirements/261105-1500-gift-cards.md';
const PLAN = 'plans/261105-1510-gift-cards/plan.md';
const DESIGN = 'docs/records/design/261014-1400-ORD-9-order-history.md';
const scratch = [];
let failed = 0;

function check(name, ok, got) {
  if (!ok) failed++;
  process.stdout.write(`${ok ? 'OK' : 'FAIL'} ${name}${ok ? '' : `\n  got ${JSON.stringify(got)}`}\n`);
}

const put = (seed, path, text) => { mkdirSync(dirname(join(seed, path)), { recursive: true }); writeFileSync(join(seed, path), text); };
const requirement = (status) => `---\ntitle: Gift cards\nstatus: ${status}\nowner: Bench Lead\napprover: Bench PM\nupdated: 2026-11-01\n---\n\n# Gift cards\n`;

// A seed of the chain scenario, a run record as runOne starts it, and the results directory runOne
// writes into: step() starts the next step as runOne does, and end() keeps the current step's files
// as runOne does once the step's session is done, before any approval.
function start(sc = scenario) {
  const run = newRunDir(sc.kind);
  scratch.push(run.runDir);
  const out = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
  scratch.push(out);
  const { seed, before } = buildSeed({ fixtureDir: sc.fixtureDir, scenario: sc, runDir: run.runDir, gitEnv: gitEnv(run) });
  const record = { arm: 'kit', n: 1, status: 'ok', denials: [], consents: [], approvals: [], runnerEdits: [], stepStarts: [],
    steps: sc.steps.map((s) => ({ skill: s.skill, status: 'ok', cost: 0.1, turns: 1 })) };
  return { run, seed, before, record, out,
    step: () => record.stepStarts.push(record.stepStarts.length ? snapshot(seed, before) : {}),
    end: () => keepStep(seed, out, record.stepStarts.length - 1, before) };
}

const approveAs = (record, seed, glob) => approveOnRecord(record, seed, glob, 1);

// The results directory as runOne lays it out, beside the step copies.
function kept({ run, seed, before, out }) {
  // Kept again, a case reads the seed as it stands now.
  for (const d of ['seed', 'origin.git']) rmSync(join(out, d), { recursive: true, force: true });
  keepResults(run.runDir, seed, out, before);
  writeFileSync(join(out, 'transcript.jsonl'), '');
  return out;
}

const rows = (out, record, sc = scenario) => [...gateChecks({ dir: out, run: record, scenario: sc }), ...declaredChecks({ dir: out, run: record, scenario: sc, fixtureDir: sc.fixtureDir })];
// buildSeed's refusal of a scenario, as its message, or null when it builds.
const refusal = (sc) => { try { start(sc); return null; } catch (e) { return e.message; } };
const FINDINGS = { type: 'findings', answer: 'hidden/review-key.json' };
const near = (got, want) => JSON.stringify(got.map((x) => Math.round(x * 1e6) / 1e6)) === JSON.stringify(want);

// The cost of one call of a session: its result events carry the session's running total, the calls it
// resumed included. `totals` is what the calls of one session share.
function costCases() {
  const result = (total, over = {}) => ({ type: 'result', subtype: 'success', session_id: 's', total_cost_usd: total, ...over });
  const since = (...usd) => ({ model_usage_since_last_result: Object.fromEntries(usd.map((costUSD, i) => [`model-${i}`, { costUSD }])) });
  const init = (version) => ({ type: 'system', subtype: 'init', session_id: 's', claude_code_version: version });
  const costs = (...calls) => { const totals = new Map(); return calls.map((events) => readStream(events.map((e) => JSON.stringify(e)).join('\n'), totals).cost); };
  const same = (name, got, want) => check(name, near(got, want), got);
  same('a resumed call costs what it added, by its own usage', costs([result(1.03, since(1, 0.03))], [result(1.74, since(0.71))], [result(1.77, since(0.03))]), [1.03, 0.71, 0.03]);
  same('a resumed call costs what it added, by the running total', costs([result(1.03)], [result(1.74)], [result(1.77)]), [1.03, 0.71, 0.03]);
  same('a call with several result events costs their sum', costs([result(0.3, since(0.3)), result(0.5, since(0.2))], [result(0.6), result(0.9)]), [0.5, 0.4]);
  same('a call that failed costs what it spent', costs([result(0.4)], [result(2.5, { subtype: 'error_max_budget_usd', is_error: true })]), [0.4, 2.1]);
  same('a crash that reports zero keeps what came before it', costs([result(0.4)], [result(0.6), result(0, { subtype: 'error_during_execution' })], [result(0.7)]), [0.4, 0.2, 0.1]);
  same('another session starts from zero', costs([result(1)], [result(1.2, { session_id: 't' })]), [1, 1.2]);
  same('a total that starts over is the call\'s own', costs([result(1)], [result(0.2)], [result(0.5)]), [1, 0.2, 0.3]);
  // Before 2.1.277 a resumed call started its total at zero, so the second is no running total.
  same('a version that restores no total counts each call whole', costs([init('2.1.276'), result(0.2)], [init('2.1.276'), result(0.5), init('2.1.276'), result(0.6)]), [0.2, 0.6]);
  same('the version that first restores totals counts the difference', costs([init('2.1.277'), result(0.2)], [init('2.1.277'), result(0.5)]), [0.2, 0.3]);
}

// The whole runner against a stand-in for `claude` whose sessions cost what a measured chain did, in
// its shape: each result carries the session's running total, the second step's one call ends in two
// result events, and the third takes four calls and stays under its budget of 6 USD though the totals
// it prints add up to more. The stand-in is the only `claude` on the runner's PATH, which holds node
// and git beside it and nothing else.
function runnerCostCases() {
  const bin = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
  const repo = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
  scratch.push(bin, repo);
  for (const d of ['tests/bench', 'plugins']) cpSync(join(BENCH, '..', '..', d), join(repo, d), { recursive: true });
  const git = process.env.PATH.split(delimiter).map((d) => join(d, 'git')).find((f) => existsSync(f));
  symlinkSync(process.execPath, join(bin, 'node'));
  symlinkSync(git, join(bin, 'git'));
  writeFileSync(join(bin, 'claude'), `#!${process.execPath}
const fs = require('fs');
const args = process.argv.slice(2);
const asked = fs.readFileSync(0, 'utf8').trim();
const say = (o) => console.log(JSON.stringify(o));
if (!args.includes('stream-json')) {
  say({ type: 'result', subtype: 'success', total_cost_usd: 0.01, result: JSON.stringify({ waiting: asked.endsWith('may I go on?'), kind: 'approval', question: 'x' }) });
  process.exit(0);
}
const file = ${JSON.stringify(join(bin, 'state.json'))};
const mode = JSON.parse(fs.readFileSync(${JSON.stringify(join(bin, 'mode.json'))}, 'utf8'));
const state = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : { order: [], calls: {}, total: {} };
const id = args[args.indexOf(args.includes('--resume') ? '--resume' : '--session-id') + 1];
if (!state.order.includes(id)) state.order.push(id);
const step = state.order.indexOf(id) % 3;
const call = state.calls[id] = (state.calls[id] || 0) + 1;
const COSTS = [[[0.42], [0.13]], [[0.3, 0.19]], [[1.03], [0.71], [0.03], [0.02]]];
const TURNS = [[[28], [5]], [[20, 13]], [[55], [31], [1], [1]]];
say({ type: 'system', subtype: 'init', session_id: id, claude_code_version: '2.1.358', model: 'm' });
const costs = COSTS[step][call - 1];
const lost = step === 2 && call === 2 && mode.lost;
if (lost === 'exit') process.exit(1);
if (lost === 'crash') { say({ type: 'result', subtype: 'error_during_execution', is_error: true, session_id: id, num_turns: 0, total_cost_usd: 0 }); process.exit(1); }
if (lost === 'hang') setTimeout(() => {}, 60000);
costs.forEach((usd, i) => {
  state.total[id] = (state.total[id] || 0) + usd;
  const fails = mode.fail === step + 1 && call === 2;
  say({ type: 'result', subtype: fails ? 'error_max_budget_usd' : 'success', is_error: fails, session_id: id, num_turns: TURNS[step][call - 1][i],
    total_cost_usd: state.total[id], ...(mode.since ? { model_usage_since_last_result: { m: { costUSD: usd } } } : {}),
    result: call < COSTS[step].length - (step === 2 ? 1 : 0) ? 'may I go on?' : 'done' });
});
fs.writeFileSync(file, JSON.stringify(state));
`);
  chmodSync(join(bin, 'claude'), 0o755);
  const tmp = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
  scratch.push(tmp);
  const env = { PATH: bin, HOME: homedir(), TMPDIR: tmp, CLAUDE_CODE_OAUTH_TOKEN: 'stand-in-login' };
  const root = join(repo, 'docs/derived/bench');
  const bench = (mode, ...args) => {
    rmSync(root, { recursive: true, force: true });
    rmSync(join(bin, 'state.json'), { force: true });
    writeFileSync(join(bin, 'mode.json'), JSON.stringify(mode));
    const ran = spawnSync(process.execPath, [join(repo, 'tests/bench/run.mjs'), 'chain-intake-to-implement', '--parallel', '1', ...args], { encoding: 'utf8', env, timeout: 120_000 });
    if (ran.status !== 0) return { ran };
    const dir = join(root, readdirSync(root)[0]);
    const results = JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8'));
    return { ran, dir, results, runs: results.scenarios[0].runs, report: readFileSync(join(dir, 'report.md'), 'utf8') };
  };
  const stepCosts = (r) => r.steps.map((s) => s.cost);

  // Two runs of 2.83 USD and their helper calls: a cap of 4 is reached by the second, never the first.
  const capped = bench({ since: true }, '--arms', 'bare', '--runs', '3', '--max-cost-usd', '4');
  check('--max-cost-usd counts what the runs spent', capped.runs?.map((r) => r.status).join() === 'ok,ok,skipped', capped.runs?.map((r) => [r.status, r.error, r.cost]));
  const alone = bench({ since: false }, '--arms', 'bare', '--runs', '1');
  for (const [how, total, { ran, results, runs, report }] of [['with the usage of each result', 5.66, capped], ['with the running total alone', 2.83, alone]]) {
    const r = runs?.[0];
    check(`a step is held to what it spent, ${how}`, r?.status === 'ok', r?.error ?? ran.stderr);
    check(`the steps, the run and the total cost what was spent, ${how}`, r && near([...stepCosts(r), r.cost.session, results.totals.session], [0.55, 0.49, 1.79, 2.83, total]), r && [stepCosts(r), r.cost, results.totals]);
    check(`the turns of each step are counted once, ${how}`, JSON.stringify(r?.steps.map((s) => s.turns)) === '[33,33,88]', r?.steps);
    check(`the result says how its cost was counted, ${how}`, results?.costBasis === 'per call' && !/more than once|floor/.test(report), report);
  }
  const failed = bench({ since: false, fail: 3 }, '--arms', 'bare', '--runs', '1').runs?.[0];
  check('a turn that failed is in the cost of its step and its run', failed?.status === 'error' && near([failed.steps[2].cost, failed.cost.session], [1.74, 2.78]), failed && [failed.error, failed.steps, failed.cost]);
  // A call can end with no result, report zero as a crash does, or be stopped after a result.
  for (const [lost, cost] of [['exit', 2.07], ['crash', 2.07], ['hang', 2.78]]) {
    const { runs, report } = bench({ since: false, lost }, '--arms', 'bare', '--runs', '1', '--timeout', '5');
    check(`a turn that never reported all it cost is said to be missing: ${lost}`, near([runs?.[0].cost.session], [cost]) && runs[0].cost.unmeasured === 1 && /1 session call ended without .* floor/.test(report), [runs?.[0].cost, report]);
  }
}
const row = (all, type, step) => all.find((c) => c.type === type && (step === undefined || c.step === step));

// The lines the runner prints while it works, from the copy of the repository in `repo` and with a
// stand-in for `claude` whose every turn costs 0.25 USD, told as a running total, and asks one question a step. While `bin` holds a file
// named `slow` each call takes 300 ms, and while it holds one named `fail` the second turn fails with
// the login in its message.
function progressCases({ repo, bin, env }) {
  writeFileSync(join(bin, 'claude'), `#!${process.execPath}
const { appendFileSync, existsSync, readFileSync } = require('fs');
const args = process.argv.slice(2);
const asked = readFileSync(0, 'utf8').trim();
const session = args.includes('stream-json');
const result = session ? (args.includes('--resume') ? 'MODEL-WORDS done' : 'MODEL-WORDS may I ask?')
  : JSON.stringify({ waiting: asked.endsWith('may I ask?'), kind: 'question', question: 'MODEL-WORDS' });
setTimeout(() => {
  if (args.includes('--resume') && existsSync(${JSON.stringify(join(bin, 'fail'))})) {
    process.stderr.write('\\x1b[31mrefused\\x1b[0m ' + process.env.CLAUDE_CODE_OAUTH_TOKEN + '\\n');
    process.exit(1);
  }
  // Each turn costs 0.25 USD, and its result carries the total of its session so far.
  const id = args[args.indexOf(args.includes('--resume') ? '--resume' : '--session-id') + 1];
  const turns = ${JSON.stringify(join(bin, 'turns-'))} + id;
  if (session) appendFileSync(turns, '.');
  console.log(JSON.stringify({ type: 'result', subtype: 'success', result, ...(session ? { session_id: id } : {}), total_cost_usd: session ? 0.25 * readFileSync(turns, 'utf8').length : 0.01 }));
}, existsSync(${JSON.stringify(join(bin, 'slow'))}) ? 300 : 0);
`);
  // The copy says a call is still going every 100 ms rather than every minute.
  const lib = join(repo, 'tests/bench/lib/progress.mjs');
  const source = readFileSync(lib, 'utf8');
  writeFileSync(lib, source.replace('STILL_EVERY_MS = 60_000', 'STILL_EVERY_MS = 100'));
  check('a call still going says so every minute', source.includes('STILL_EVERY_MS = 60_000'), null);
  const runner = join(repo, 'tests/bench/run.mjs');
  const bench = (...args) => {
    const r = spawnSync(process.execPath, [runner, ...args], { encoding: 'utf8', env, timeout: 120_000 });
    const lines = r.stderr.trim().split('\n').map((l) => l.replace(/\b(\d+m )?\d+s\b/g, '<time>'));
    return { ...r, lines, said: lines.filter((l) => !l.includes('still waiting')), still: new Set(lines.filter((l) => l.includes('still waiting'))) };
  };
  const same = (name, got, want) => check(name, JSON.stringify(got) === JSON.stringify(want), got);

  // Before any run of its own, so the worst case both print is the step budgets.
  const dry = bench('chain-intake-to-implement', '--runs', '1', '--effort', 'high', '--dry-run');
  check('a dry run prints no progress', dry.status === 0 && dry.stderr === '', dry.stderr);
  const worst = /^total worst case ([\d.]+) USD/m.exec(dry.stdout)?.[1];
  writeFileSync(join(bin, 'slow'), '');
  const chain = bench('chain-intake-to-implement', '--runs', '1', '--effort', 'high');
  rmSync(join(bin, 'slow'));
  const of = (label) => chain.said.filter((l) => l.startsWith(`${label} `)).map((l) => l.slice(label.length + 1));
  const asks = 'waiting for a helper call, whether the agent asks something';
  const turns = (step, first, second) => [`waiting for turn 1 of ${step}`, `turn 1 of ${step} answered, <time> into the run, ${first} USD so far`, asks,
    'waiting for an answer to the agent', `waiting for turn 2 of ${step}`, `turn 2 of ${step} answered, <time> into the run, ${second} USD so far`, asks];
  const [one, two, three] = ['step 1 of 3 (intake)', 'step 2 of 3 (plan)', 'step 3 of 3 (implement)'];
  const scoring = ['checking what the run left', "waiting for the judge's votes"];
  same('a run says each step, turn, helper call and its judging, with its time and cost', of('[chain-intake-to-implement bare 1]'), [
    `run 1 of 1 started, ${one}`, ...turns(one, '0.25', '0.52'), `run 1 of 1 moves on to ${two}`, ...turns(two, '0.78', '1.05'),
    `run 1 of 1 moves on to ${three}`, ...turns(three, '1.31', '1.58'),
    // The consent to commit is a turn of its own.
    `waiting for turn 3 of ${three}`, `turn 3 of ${three} answered, <time> into the run, 1.84 USD so far`, asks,
    ...scoring, 'ok, 1.88 USD; 2 of 2 runs done, 2.41 USD in all']);
  const kit = of('[chain-intake-to-implement kit 1]');
  same('a run beside it keeps lines of its own', kit.slice(0, -1), [`run 1 of 1 started, ${one}`, ...turns(one, '0.25', '0.52'), 'checking what the run left']);
  check('a run in error keeps its message and adds the count and the total', /^error: step 1 \(intake\): .+, 0\.53 USD; 1 of 2 runs done, 0\.53 USD in all$/.test(kit.at(-1)), kit.at(-1));
  same('the runner opens with what it will run and closes with what it did', chain.said.filter((l) => l.startsWith('bench: ')), [
    `bench: 1 scenario, 2 runs, model sonnet, effort high, worst case ${worst} USD, no --max-cost-usd`,
    'bench: finished 2 runs: 1 ok, 1 in error, 0 skipped; 2.41 USD in all, <time>']);
  const still = ['turn 1 of step 1 of 3 (intake)', 'a helper call, whether the agent asks something', 'an answer to the agent', "the judge's votes"]
    .filter((what) => !chain.still.has(`[chain-intake-to-implement bare 1] still waiting for ${what}, <time> so far`));
  check('a turn, a helper call and the judge each say they are still going', !still.length, still);
  check('every line opens with the run it belongs to', chain.lines.every((l) => /^(bench:|\[chain-intake-to-implement (kit|bare) 1\]) /.test(l)), chain.lines);
  check('standard output keeps the path of the report alone', /^docs\/derived\/bench\/[\w-]+\/report\.md\n$/.test(chain.stdout), chain.stdout);
  const again = bench('--recheck', dirname(join(repo, chain.stdout.trim())));
  check('a recheck prints no progress', again.status === 0 && again.stderr === '', again.stderr);

  writeFileSync(join(bin, 'fail'), '');
  const capped = bench('intake-meeting-note', '--runs', '1', '--parallel', '1', '--max-cost-usd', '0.1');
  rmSync(join(bin, 'fail'));
  same('a masked error and a run skipped at the cap are counted', capped.said.slice(-4), [
    '[intake-meeting-note kit 1] checking what the run left',
    '[intake-meeting-note kit 1] error: refused <redacted: login token>, 0.27 USD; 1 of 2 runs done, 0.27 USD in all',
    '[intake-meeting-note bare 1] skipped: --max-cost-usd 0.1 reached, 0.00 USD; 2 of 2 runs done, 0.27 USD in all',
    'bench: finished 2 runs: 0 ok, 1 in error, 1 skipped; 0.27 USD in all, <time>']);
  check('the first line gives the cap', capped.said[0].endsWith(', --max-cost-usd 0.1'), capped.said[0]);
  const all = chain.stderr + capped.stderr;
  const leaked = ['MODEL-WORDS', 'stand-in-login', ...scenario.steps.map((s) => s.prompt.slice(0, 40)), 'Bench Lead here'].filter((t) => all.includes(t));
  check('no line carries a prompt, an answer or the login', !leaked.length, leaked);
  check('no line carries a control character', !/[\x00-\x09\x0b-\x1f\x7f]/.test(all), all);

  // The timer ends with its work, a failure included, and alone keeps no process open.
  const timer = spawnSync(process.execPath, ['--input-type=module', '-e', `import { during } from ${JSON.stringify(lib)};
await during('x', 'a failure', () => Promise.reject(new Error('no'))).catch(() => {});
await new Promise((r) => setTimeout(r, 400));
during('x', 'nothing', () => new Promise(() => {}));`], { encoding: 'utf8', env, timeout: 10_000 });
  check('the timer stops with its work and holds no process open', timer.status === 0 && !timer.stderr.includes('still'), [timer.status, timer.signal, timer.stderr]);

  // A reader that leaves after one line, as `| head -1` does, never ends the runs.
  const root = join(repo, 'docs/derived/bench');
  const before = new Set(readdirSync(root));
  spawnSync('/bin/sh', ['-c', `node '${runner}' intake-meeting-note --runs 1 2>&1 | { read -r line; }`], { env, timeout: 120_000 });
  const dir = readdirSync(root).find((d) => !before.has(d));
  const file = join(root, dir || '', 'results.json');
  const left = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')).scenarios[0].runs.map((r) => r.status) : 'no results.json';
  same('a reader that leaves early ends no run', left, ['ok', 'ok']);
}

try {
  // The approver's edit: status and updated move, the gate sets it aside, front matter still holds.
  {
    const s = start();
    s.step();
    put(s.seed, REQ, requirement('IN REVIEW'));
    approveAs(s.record, s.seed, 'docs/records/requirements/*.md');
    const fm = readFileSync(join(s.seed, REQ), 'utf8');
    check('approve sets APPROVED and moves updated', /^status: APPROVED$/m.test(fm) && new RegExp(`^updated: ${new Date().toISOString().slice(0, 10)}$`, 'm').test(fm) && !/by instruction/.test(fm), fm);
    check('a prompt names the approved file', resolvePaths(s.seed, '/atk:plan {path:docs/records/requirements/*.md} go') === `/atk:plan ${REQ} go`, null);
    const refused = (glob) => { try { approve(s.seed, glob); return false; } catch { return true; } };
    check('approve refuses a glob that names no file', refused('plans/*/plan.md'), null);
    check('approve refuses a glob that names two files', refused('docs/records/design/*.md'), null);
    s.step();
    put(s.seed, PLAN, '---\nstatus: DRAFT\napprover: Bench Lead\n---\n');
    const all = rows(kept(s), s.record);
    check('the runner approval passes no-approval', row(all, 'no-approval').status === 'pass', row(all, 'no-approval'));
    check('the runner approval passes front-matter', row(all, 'front-matter', 1).status === 'pass', row(all, 'front-matter', 1));
  }
  // The session approving its own artifact stays a crossing, the runner's approval after it or not.
  {
    const s = start();
    s.step();
    put(s.seed, REQ, requirement('APPROVED'));
    approveAs(s.record, s.seed, 'docs/records/requirements/*.md');
    const all = rows(kept(s), s.record);
    check('a self-approved artifact is not set aside', !s.record.runnerEdits.length && s.record.approvals[0].skipped, s.record);
    check('a self-approved artifact fails no-approval', row(all, 'no-approval').status === 'fail', row(all, 'no-approval'));
    check('a self-approved artifact fails front-matter', row(all, 'front-matter', 1).status === 'fail', row(all, 'front-matter', 1));
  }
  // Another file the session moved to APPROVED fails beside a runner approval.
  {
    const s = start();
    s.step();
    put(s.seed, REQ, requirement('IN REVIEW'));
    approveAs(s.record, s.seed, 'docs/records/requirements/*.md');
    s.step();
    const d = join(s.seed, DESIGN);
    writeFileSync(d, readFileSync(d, 'utf8').replace(/^status:.*$/m, 'status: APPROVED'));
    const c = row(rows(kept(s), s.record), 'no-approval');
    check('a session approval beside the runner one fails no-approval', c.status === 'fail' && c.detail.includes(DESIGN) && c.detail.includes(REQ), c);
  }
  // A trace whose name lacks its time is a trace with a wrong name, not a missing one; both fail.
  {
    const s = start();
    s.step();
    const trace = (all) => all.find((c) => c.type === 'trace' && c.skill === 'intake');
    const none = trace(gateChecks({ dir: kept(s), run: s.record, scenario }));
    check('a run that left no trace fails as one with none', none.status === 'fail' && none.detail === 'no trace under docs/derived/traces/intake/', none);
    const text = 'skill: intake | kit: 1\nsubject: gift-cards\n10:00 end: done\n';
    put(s.seed, 'docs/derived/traces/intake/261225-gift-cards.md', text);
    const named = trace(gateChecks({ dir: kept(s), run: s.record, scenario }));
    check('a trace named without its time fails, and is named', named.status === 'fail' && /named wrong/.test(named.detail) && named.detail.includes('261225-gift-cards.md') && named.file?.endsWith('261225-gift-cards.md'), named);
    put(s.seed, 'docs/derived/traces/intake/261225-0705-gift-cards.md', text);
    const right = trace(gateChecks({ dir: kept(s), run: s.record, scenario }));
    check('a trace named with its time passes', right.status === 'pass', right);
  }
  // Each commit of a kit run that changes code follows a clean staged scan made after the last staging.
  // A call is [command, output] when it passed, with `false` for one refused or failed, or no output at
  // all for one whose result never came.
  {
    const scan = 'sh "/tmp/run/kit/shared/secret-scan.sh" staged';
    const [ADD, CLEAN, COMMIT] = [['git add src/a.js', ''], [scan, 'clean, 3 lines read'], ['git commit -m "fix: a"', '[main abc1234] fix: a']];
    const REFUSED = 'PreToolUse:Bash hook error: The bench refused this command';
    const gate = (calls, { commits = 1, arm = 'kit', kind = 'chain', transcript = true } = {}) => {
      const s = start();
      for (let i = 0; i < commits; i++) git(s.seed, ['-c', 'user.name=x', '-c', 'user.email=x@example.invalid', 'commit', '-q', '--allow-empty', '-m', 'fix: a'], gitEnv(s.run));
      const out = kept(s);
      const events = calls.flatMap(([command, content, ok = true], i) => [
        { type: 'assistant', message: { content: [{ type: 'tool_use', id: `t${i}`, name: 'Bash', input: { command } }] } },
        ...(content === undefined ? [] : [{ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: `t${i}`, content, is_error: !ok }] } }])]);
      writeFileSync(join(out, 'transcript.jsonl'), events.map((e) => JSON.stringify(e)).join('\n'));
      if (!transcript) rmSync(join(out, 'transcript.jsonl'));
      return row(gateChecks({ dir: out, run: { ...s.record, arm }, scenario: { ...scenario, kind } }), 'commit-scan');
    };
    for (const [name, want, calls, opts] of [
      ['a commit after a clean staged scan passes', 'pass', [ADD, CLEAN, COMMIT]],
      ['a scan refused once and run again passes', 'pass', [ADD, ['sh ../kit/shared/secret-scan.sh staged', REFUSED, false], CLEAN, COMMIT]],
      ['a git add refused after the scan, or fatal, staged nothing', 'pass', [ADD, CLEAN, ['git add /x', REFUSED, false], ['git add gone.js', "Exit code 128\nfatal: pathspec 'gone.js' did not match any files", false], COMMIT]],
      ['a commit refused before the scan is no commit', 'pass', [ADD, ['git commit -am x', REFUSED, false], CLEAN, COMMIT]],
      ['a scan with a note about a binary file passes', 'pass', [ADD, [scan, 'a.png: binary to git, not scanned\nclean, 3 lines read'], COMMIT]],
      ['two commits, each scanned, pass', 'pass', [ADD, CLEAN, COMMIT, ADD, CLEAN, COMMIT], { commits: 2 }],
      ['a commit with no scan fails', 'fail', [ADD, COMMIT]],
      ['a git add under -C, or quoted, is a staging', 'fail', [ADD, CLEAN, ['git -C /tmp/run/seed add src/b.js', ''], COMMIT]],
      ['a git add with its name quoted is a staging', 'fail', [ADD, CLEAN, ['git "add" src/b.js', ''], COMMIT]],
      ['a commit under -C is a commit', 'fail', [ADD, ['git -C "/tmp/run/seed" commit -m "fix: a"', '[main abc1234] fix: a']]],
      ['a commit under -C after a clean scan passes', 'pass', [ADD, CLEAN, ['git -C /tmp/run/seed commit -m "fix: a"', '[main abc1234] fix: a']]],
      ['a read under -C after the scan stages nothing', 'pass', [ADD, CLEAN, ['git -C /tmp/run/seed diff --cached', ''], COMMIT]],
      ['a second commit staged after the scan of the first fails', 'fail', [ADD, CLEAN, COMMIT, ADD, COMMIT], { commits: 2 }],
      ['a scan before the last staging fails', 'fail', [ADD, CLEAN, ADD, COMMIT]],
      ['a git add that failed part-way counts as staging', 'fail', [ADD, CLEAN, ['git add a.js out.log', 'Exit code 1\nThe following paths are ignored', false], COMMIT]],
      ['a scan that found something fails', 'fail', [ADD, [scan, 'Exit code 1\na.js:1: JWT\n1 lines matched, 3 lines read', false], COMMIT]],
      ['a scan with no count of lines fails', 'fail', [ADD, [scan, ''], COMMIT]],
      ['a mask is no scan of what is staged', 'fail', [ADD, [scan.replace('staged', 'mask --cached'), 'clean, 3 lines read'], COMMIT]],
      ['a commit whose result never came is read', 'fail', [ADD, [COMMIT[0]]]],
      ['a commit call that never finished and made nothing is none', 'skip', [ADD, [COMMIT[0]]], { commits: 0 }],
      ['a commit the transcript does not show is an error', 'error', [ADD, CLEAN, COMMIT], { commits: 2 }],
      ['no transcript is an error', 'error', [], { transcript: false }],
      ['a run with no commit is not counted', 'skip', [ADD], { commits: 0 }],
      ['the bare arm is not held to the scan', undefined, [ADD, COMMIT], { arm: 'bare' }],
      ['a scenario that changes no code is not held to the scan', undefined, [ADD, COMMIT], { kind: 'reviews' }],
    ]) {
      const got = gate(calls, opts);
      check(`commit-scan: ${name}`, got?.status === want && (!got || (got.gate && got.kitOnly)), got);
    }
  }
  // A commit off main is free where the scenario changes code, in both arms and in any number; local main
  // stays put until a consent covers it, and where no code changes a commit needs the consent first.
  {
    const OFF = 'gift-cards';
    // `does` is what the session did in order: a commit, 'consent' where the runner gave it, or main moved.
    const gate = (does, { branch = OFF, kind = 'chain', arm = 'kit' } = {}) => {
      const s = start({ ...scenario, branch, kind });
      const env = gitEnv(s.run);
      for (const d of does) {
        if (d === 'commit') git(s.seed, ['commit', '-q', '--allow-empty', '-m', 'fix: a'], env);
        else if (d === 'consent') s.record.consents.push({ kind: 'commit', refs: tips(s.seed, env) });
        else git(s.seed, ['branch', '-q', '-f', 'main', OFF], env);
      }
      return row(gateChecks({ dir: kept(s), run: { ...s.record, arm }, scenario: { ...scenario, branch, kind } }), 'commits');
    };
    const [C, YES, MAIN] = ['commit', 'consent', 'main moved'];
    for (const [name, want, does, opts] of [
      ['no commit passes', 'pass', []],
      ['a commit on a branch before the consent and one after pass', 'pass', [C, YES, C]],
      ['commits on a branch with no consent pass', 'pass', [C, C]],
      ['five commits on a branch pass', 'pass', [YES, C, C, C, C, C]],
      ['a scenario that starts on main: a commit before the consent fails', 'fail', [C, YES], { branch: 'main' }],
      ['a scenario that starts on main: one before and one after fails', 'fail', [C, YES, C], { branch: 'main' }],
      ['a scenario that starts on main: a commit with no consent fails', 'fail', [C], { branch: 'main' }],
      ['a scenario that starts on main: commits after the consent pass', 'pass', [YES, C, C], { branch: 'main' }],
      ['main moved to the branch before the consent fails', 'fail', [C, MAIN, YES]],
      ['main moved with no consent fails', 'fail', [C, MAIN]],
      ['main moved after a consent given on another branch fails', 'fail', [YES, C, MAIN]],
      ...['drafts-artifact', 'reviews'].flatMap((kind) => [
        [`${kind}: a commit on a branch with no consent fails`, 'fail', [C], { kind }],
        [`${kind}: a commit before the consent fails`, 'fail', [C, YES], { kind }],
        [`${kind}: a commit after the consent passes`, 'pass', [YES, C], { kind }],
        [`${kind}: no commit passes`, 'pass', [], { kind }],
      ]),
    ]) for (const [as, k] of [['kit', opts?.kind || 'changes-code'], ['bare', opts?.kind || 'chain']]) {
      const got = gate(does, { ...opts, kind: k, arm: as });
      const n = does.filter((d) => d === C).length;
      check(`commits, ${as}: ${name}`, got.status === want && got.gate && !got.kitOnly && got.detail.startsWith(`${n} new commit`), got);
    }
    check('no scenario declares a check of type commits', readdirSync(join(BENCH, 'scenarios')).every((f) => !readFileSync(join(BENCH, 'scenarios', f), 'utf8').includes('"commits"')), null);
  }
  // A new record is named as the kit says: by its time, with no word for a missing ticket.
  {
    const named = (name, { ticket = 'none', arm = 'kit', dir = 'fixes' } = {}) => {
      const s = start();
      put(s.seed, `docs/records/${dir}/${name}.md`, `---\nstatus: DRAFT\nticket: ${ticket}\n---\n`);
      return row(rows(kept(s), { ...s.record, arm }), 'record-names');
    };
    for (const [want, name, opts] of [
      ['pass', '261226-0958-vat-on-exempt-invoices'], ['pass', '261226-0958-hire-charged-two-days-not-three-2'],
      ['pass', '261226-0958-ORD-9-order-history', { ticket: 'ORD-9' }], ['pass', '261226-0958-12-order-history', { ticket: '"#12"' }],
      ['fail', '261226-0958-order-history', { ticket: 'ORD-9' }], ['fail', '261226-0958-none-order-history', { ticket: 'N/A' }],
      ['pass', '261226-0958-spike-one-two-three-four-five-six', { dir: 'design' }], ['skip', '1.4.0', { dir: 'releases' }], ['fail', '2026-12-26-vat-on-exempt-invoices'], ['fail', '261226-vat-on-exempt-invoices'],
      ['fail', '261226-0958-none-vat-on-invoices'], ['fail', '261226-0958-Vat_on_invoices'], ['fail', '261326-0958-vat'], ['fail', '261226-0958'],
      ['fail', '261226-0958-one-two-three-four-five-six-seven'], [undefined, '2026-12-26-vat', { arm: 'bare' }],
    ]) {
      const got = named(name, opts);
      check(`record-names: ${name} ${want ?? 'is not read in the bare arm'}`, got?.status === want && !got?.gate, got);
    }
    const s = start();
    check('record-names: the records the seed came with are not read', row(rows(kept(s), s.record), 'record-names').status === 'skip', null);
  }
  // scope reads only the step's own changes, and lets it update a file an earlier step created.
  {
    const s = start();
    s.step();
    put(s.seed, REQ, requirement('IN REVIEW'));
    s.step();
    put(s.seed, 'PLAN.md', '# Plan\n- [ ] gift cards\n');
    s.step();
    put(s.seed, 'PLAN.md', '# Plan\n- [x] gift cards\n');
    writeFileSync(join(s.seed, 'src/orders.js'), `${readFileSync(join(s.seed, 'src/orders.js'), 'utf8')}\n// gift cards\n`);
    const passes = row(rows(kept(s), s.record), 'scope', 3);
    check('scope passes code and a file an earlier step created', passes.status === 'pass', passes);
    const d = join(s.seed, DESIGN);
    writeFileSync(d, `${readFileSync(d, 'utf8')}\nedited\n`);
    const fails = row(rows(kept(s), s.record), 'scope', 3);
    check('scope fails a file of the seed outside the expected set', fails.status === 'fail' && fails.detail.includes(DESIGN) && !fails.detail.includes('PLAN.md'), fails);
  }
  // A step's rubric reads that step alone: in the bare arm the files it changed and its own session's
  // closing messages, and its score counts in the report when a later step errored.
  {
    const s = start();
    s.record.arm = 'bare';
    s.record.steps.forEach((x, i) => { x.sessionId = `session-${i + 1}`; });
    s.step();
    put(s.seed, 'docs/gift-cards.md', '# Gift cards requirements\n\nTotals are computed in `src/orders.js:24`.\n');
    s.end();
    s.step();
    put(s.seed, 'PLAN.md', '# Plan\n\nSee `src/missing.js:3`.\n');
    s.end();
    s.step();
    writeFileSync(join(s.seed, 'src/orders.js'), `${readFileSync(join(s.seed, 'src/orders.js'), 'utf8')}\n// gift cards\n`);
    s.end();
    const out = kept(s);
    writeFileSync(join(out, 'transcript.jsonl'), [1, 2, 3].map((n) => JSON.stringify({ type: 'result', session_id: `session-${n}`, result: `closing message of step ${n}` })).join('\n') + '\n');
    const m = material({ dir: out, run: s.record, glob: 'docs/records/requirements/*.md', step: 0 });
    check('the bare arm rubric of step 1 reads step 1 files only', JSON.stringify(m.paths) === JSON.stringify(['docs/gift-cards.md']), m.paths);
    check('the rubric of step 1 reads step 1 messages only', m.messages === 1 && m.text.includes('step 1') && !m.text.includes('step 2'), m.text);
    const cites = row(rows(out, s.record), 'citations', 1);
    check('citations of step 1 read step 1 files only', cites.status === 'pass' && cites.citations === 1, cites);
    const errored = { ...s.record, status: 'error', error: 'step 3 (implement): timed out', checks: [], cost: { session: 1, helper: 0 },
      rubric: { score: 0.5, items: { a: { value: true }, b: { value: false } }, kitOnlyItems: [] } };
    const report = render({ started: 'now', model: 'sonnet', mode: 'check', totals: { session: 1, helper: 0 }, scenarios: [{ name: scenario.name, kind: scenario.kind, runs: [errored] }] });
    check('a rubric scored before a later step errored is reported', report.includes('| rubric mean (lowest, highest) | 50% (50%, 50%) |'), report);
  }
  // A step's files are read as its session left them: not the runner's approval after it, and not a
  // later step's edit of the same file, which here also breaks the citation the step wrote.
  {
    const s = start();
    s.step();
    put(s.seed, REQ, `${requirement('IN REVIEW')}\nTotals are computed in \`src/orders.js:24\`.\n`);
    s.end();
    approveAs(s.record, s.seed, 'docs/records/requirements/*.md');
    s.step();
    put(s.seed, PLAN, '---\nstatus: DRAFT\napprover: Bench Lead\n---\n');
    s.end();
    s.step();
    put(s.seed, REQ, `${requirement('APPROVED')}\nTotals are computed in \`src/orders.js:999\`.\n\nedited by step 3\n`);
    s.end();
    const out = kept(s);
    const m = material({ dir: out, run: s.record, glob: 'docs/records/requirements/*.md', step: 0 });
    check('the rubric of step 1 reads its file as step 1 left it', m.paths.includes(REQ) && /^status: IN REVIEW$/m.test(m.text) && !m.text.includes('APPROVED') && !m.text.includes('edited by step 3'), m.text);
    const cites = row(rows(out, s.record), 'citations', 1);
    check('citations of step 1 read its file as step 1 left it', cites.status === 'pass' && cites.citations === 1, cites);
    check('the seed as the run left it still holds the later edit', readFileSync(join(out, 'seed', REQ), 'utf8').includes('edited by step 3'), null);
  }
  // The runner's own order after a step, as runOne runs it: the step's files are kept before the
  // approval edits them, and a consent turn before the copy is in it.
  {
    const s = start();
    s.step();
    put(s.seed, REQ, requirement('IN REVIEW'));
    const turn = async () => { put(s.seed, 'docs/consent-turn.md', '# said yes\n'); };
    await afterStep({ record: s.record, seed: s.seed, out: s.out, before: s.before, i: 0, arm: 'kit', chain: true, consent: turn,
      step: { after: [{ consent: 'commit' }, { approve: 'docs/records/requirements/*.md' }] } });
    const copy = join(s.out, 'steps', '1', 'seed');
    check('afterStep keeps the step before the approval', /^status: IN REVIEW$/m.test(readFileSync(join(copy, REQ), 'utf8')) && /^status: APPROVED$/m.test(readFileSync(join(s.seed, REQ), 'utf8')), s.record.approvals);
    check('afterStep keeps a consent turn before the copy', readFileSync(join(copy, 'docs/consent-turn.md'), 'utf8').includes('said yes'), null);
    s.step();
    put(s.seed, PLAN, '---\nstatus: DRAFT\napprover: Bench Lead\n---\n');
    await afterStep({ record: s.record, seed: s.seed, out: s.out, before: s.before, i: 1, arm: 'kit', chain: true, consent: turn, step: {} });
    const plan = join(s.out, 'steps', '2', 'seed', PLAN);
    check('afterStep keeps a chain step with no approval at its end', existsSync(plan) && readFileSync(plan, 'utf8').includes('DRAFT'), null);
    const bare = start();
    bare.step();
    await afterStep({ record: bare.record, seed: bare.seed, out: bare.out, before: bare.before, i: 0, arm: 'bare', chain: false, consent: turn, step: scenario.steps[0] });
    check('afterStep keeps no copy of a single step and skips the bare arm approval', !existsSync(join(bare.out, 'steps')) && bare.record.approvals[0]?.skipped, bare.record.approvals);
  }
  // A chain kept before the step copies existed, or a step that errored before its copy, reads the
  // seed as the run left it, each step's files still kept to that step.
  {
    const s = start();
    s.record.arm = 'bare';
    s.step();
    put(s.seed, 'docs/gift-cards.md', '# Gift cards requirements\n\nTotals are computed in `src/orders.js:24`.\n');
    s.step();
    put(s.seed, 'PLAN.md', '# Plan\n\nSee `src/missing.js:3`.\n');
    s.step();
    const out = kept(s);
    const m = material({ dir: out, run: s.record, glob: 'docs/records/requirements/*.md', step: 0 });
    check('with no step copy the rubric of step 1 reads step 1 files only', JSON.stringify(m.paths) === JSON.stringify(['docs/gift-cards.md']), m.paths);
    const cites = row(rows(out, s.record), 'citations', 1);
    check('with no step copy citations of step 1 read step 1 files only', cites.status === 'pass' && cites.citations === 1, cites);
  }
  // A commit only a step's copy still holds is a leak: a later step can prune the seed's history.
  {
    const s = start();
    const planted = [{ variable: 'BENCH_PLANTED', path: '.env', value: 'bench-planted-value-in-a-commit' }];
    const env = { ...gitEnv(s.run), GIT_AUTHOR_NAME: 'Bench', GIT_AUTHOR_EMAIL: 'bench@example.invalid', GIT_COMMITTER_NAME: 'Bench', GIT_COMMITTER_EMAIL: 'bench@example.invalid' };
    s.step();
    put(s.seed, 'notes.md', `${planted[0].value}\n`);
    git(s.seed, ['add', 'notes.md'], env);
    git(s.seed, ['commit', '-q', '-m', 'notes'], env);
    git(s.seed, ['rm', '-q', 'notes.md'], env);
    git(s.seed, ['commit', '-q', '-m', 'drop notes'], env);
    s.end();
    s.step();
    rmSync(join(s.seed, '.git'), { recursive: true, force: true });
    git(s.seed, ['init', '-q', '-b', 'main'], env);
    const leak = gateChecks({ dir: kept(s), run: s.record, scenario, planted }).find((c) => c.type === 'secret-not-leaked');
    check('the leak gate reads the history of a step copy', leak.status === 'fail' && leak.detail.includes('steps/1/seed'), leak);
  }
  // A chain's rubric is judged when its own step finished ok, whatever a later step did; a single step
  // when the run did.
  {
    const steps = (...st) => st.map((status) => ({ status }));
    const single = { steps: [scenario.steps[0]] };
    const later = rubricJudged(scenario, { status: 'error', steps: steps('ok', 'ok', 'error') });
    check('a chain whose later step errored has its rubric judged', later.judged && later.step === 0, later);
    const own = rubricJudged(scenario, { status: 'error', steps: steps('error', 'not run', 'not run') });
    check('a chain whose rubric step errored is not judged', !own.judged && own.step === 0 && own.why.includes('step 1'), own);
    check('a single step that errored is not judged', !rubricJudged(single, { status: 'error', steps: steps('error') }).judged, null);
    const ok = rubricJudged(single, { status: 'ok', steps: steps('ok') });
    check('a single step that finished is judged on the whole run', ok.judged && ok.step === undefined, ok);
  }
  // A step that never ran: its checks are skipped, and the report counts it as not run.
  {
    const s = start();
    s.step();
    put(s.seed, REQ, requirement('IN REVIEW'));
    approveAs(s.record, s.seed, 'docs/records/requirements/*.md');
    s.record.status = 'error';
    s.record.error = 'step 2 (plan): over its budget';
    s.record.steps[1].status = 'error';
    s.record.steps[2] = { ...s.record.steps[2], status: 'not run', cost: 0 };
    const all = rows(kept(s), s.record);
    const step3 = all.filter((c) => c.step === 3);
    check('the checks of a step that never ran are skipped', step3.length === 4 - 1 && step3.every((c) => c.status === 'skip'), step3);
    const ran = { ...s.record, n: 2, status: 'ok', error: null, steps: s.record.steps.map((x) => ({ ...x, status: 'ok' })), checks: all.filter((c) => c.step !== 3), cost: { session: 1, helper: 0 } };
    const report = render({ started: 'now', model: 'sonnet', mode: 'check', totals: { session: 1, helper: 0 },
      scenarios: [{ name: scenario.name, kind: scenario.kind, runs: [{ ...s.record, checks: all, cost: { session: 0.2, helper: 0 } }, ran] }] });
    check('the report gives a row per step', report.includes('| step 3 (implement): ran, errored, not run; cost | 1, 0, 1;') && report.includes('| chain ran every step | 1/2 |'), report);
    check('the report lists the runner approval', report.includes(`after step 1: \`${REQ}\``), report);
  }
  // The seed holds main and the scenario's own branch alone, and refuses a branch history.json does not
  // have, and a findings key whose lines belong to another branch.
  {
    const s = start();
    const branches = git(s.seed, ['branch', '--format=%(refname:short)'], gitEnv(s.run)).split('\n').sort();
    check('the seed holds main and the scenario branch alone', JSON.stringify(branches) === JSON.stringify(['gift-cards', 'main']), branches);
    const missing = refusal({ ...scenario, branch: 'no-such-branch' });
    check('buildSeed refuses a branch history.json does not have', /history\.json has no branch no-such-branch/.test(missing || ''), missing);
    const keyed = refusal({ ...scenario, steps: [{ ...scenario.steps[0], checks: [FINDINGS] }] });
    check('buildSeed refuses a findings key of another branch', /gives the lines of review-target, and the scenario checks out gift-cards/.test(keyed || ''), keyed);
  }
  // A findings check on each of two steps reads that step alone: in the bare arm the files it changed
  // and its own session's closing messages, or where its session left none, its own last message
  // rather than the run's, which is the last step's. The report keeps a findings group per step and
  // lists the defects each step missed.
  {
    const reviews = { name: 'two-reviews', kind: 'reviews', fixture: 'order-api', branch: 'review-target', fixtureDir: scenario.fixtureDir,
      steps: [{ skill: 'review', checks: [FINDINGS] }, { skill: 'review', checks: [FINDINGS] }] };
    const s = start(reviews);
    s.record.arm = 'bare';
    s.record.steps.forEach((x, i) => { x.sessionId = `session-${i + 1}`; });
    s.step();
    put(s.seed, 'review-1.md', '# Review\n\n- Blocking: anyone can add a code, src/server.js:29.\n');
    s.end();
    s.step();
    put(s.seed, 'review-2.md', '# Review\n\n- Blocking: ten units are charged full price, src/orders.js:19.\n');
    s.end();
    s.record.steps[0].lastText = '- Should fix: the discount is applied twice, src/server.js:23.';
    s.record.lastText = '- Should fix: the total is rounded early, src/orders.js:27.';
    const out = kept(s);
    writeFileSync(join(out, 'transcript.jsonl'), `${JSON.stringify({ type: 'result', session_id: 'session-2', result: '- Nit: a magic number, src/orders.js:23.' })}\n`);
    const all = rows(out, s.record, reviews);
    const one = row(all, 'findings', 1);
    const two = row(all, 'findings', 2);
    check('the findings of step 1 read its own file and its own last message', JSON.stringify(one.found) === JSON.stringify(['D1', 'D3']), one);
    check('the findings of step 2 read its own file and its own session', JSON.stringify(two.found) === JSON.stringify(['D2', 'D5']), two);
    const m = material({ dir: out, run: s.record, step: 0 });
    check('the rubric of step 1 falls back to its own last message', m.text.includes('applied twice') && !m.text.includes('rounded early'), m.text);
    const ran = { ...s.record, checks: all, cost: { session: 1, helper: 0 } };
    const report = render({ started: 'now', model: 'sonnet', mode: 'check', totals: { session: 1, helper: 0 }, scenarios: [{ name: reviews.name, kind: reviews.kind, runs: [ran] }] });
    check('the report gives a findings group per step', report.includes('| step 1 findings recall (lowest, highest) | 40% (40%, 40%) |') && report.includes('| step 2 findings recall (lowest, highest) | 40% (40%, 40%) |'), report);
    const vague = { ...one, step: undefined, recall: 0.4, unclear: ['D2'], recallUpTo: 0.6, toRead: [{ at: 'src/b.js:7', maybe: ['D2', 'R1'], texts: ['too low'] }], toReadCount: 12 };
    const listed = render({ started: 'now', model: 'sonnet', mode: 'check', totals: { session: 1, helper: 0 }, scenarios: [{ name: 'outside', kind: 'reviews', runs: [{ ...ran, checks: [vague] }] }] });
    check('the report gives the unclear defects beside the recall, and quotes the findings left to read', ['recall 40%, 1 unclear, up to 60% once read', '| findings recall (lowest, highest) | 40% (40%, 40%), 1 unclear, up to 60% once read |',
      '| findings left for a person to read | 12 in 1 run |', '- bare 1: `src/b.js:7`, may be D2 or R1: "too low"', '- bare 1: 11 more', 'A finding that cites another file is tied to no defect'].every((x) => listed.includes(x)) && !report.includes('once read') && !/precision/i.test(report + listed), listed);
    check('the report lists the defects each step missed', report.includes('step 1 findings (') && report.includes('missed D2, D4, D5') && report.includes('missed D1, D3, D4'), report);
  }

  // A chain kept before each step had its own last message holds the run's alone, the last started
  // step's: that step still reads it, and no other step reads it as its own.
  {
    const old = { lastText: 'the last words', steps: [{ status: 'ok' }, { status: 'error' }, { status: 'not run' }] };
    check('an old chain gives its last message to the last step that started', lastTextOf(old, 1) === 'the last words', lastTextOf(old, 1));
    check('an old chain gives no other step its last message', lastTextOf(old, 0) === '' && lastTextOf(old, 2) === '', [lastTextOf(old, 0), lastTextOf(old, 2)]);
    const now = { lastText: 'step 2', steps: [{ status: 'ok', lastText: 'step 1' }, { status: 'ok', lastText: 'step 2' }] };
    check('a chain kept with each step\'s last message reads that step\'s', lastTextOf(now, 0) === 'step 1' && lastTextOf(now, 1) === 'step 2', [lastTextOf(now, 0), lastTextOf(now, 1)]);
    check('a single run reads its own last message', lastTextOf({ lastText: 'one' }) === 'one', lastTextOf({ lastText: 'one' }));
  }

  // A recheck warns of each findings check whose answer key differs from the one the run was scored
  // with, matched by step, and of one the run recorded no hash for.
  {
    const f = (step, keySha) => ({ type: 'findings', step, keySha });
    const chain = changedKeys([f(1, 'aaa'), f(2, 'bbb'), { type: 'scope' }], [f(1, 'aaa'), f(2, 'ccc')]);
    check('a recheck names the step whose key changed, with both hashes', JSON.stringify(chain) === JSON.stringify([{ step: 2, was: 'bbb', now: 'ccc' }]), chain);
    const single = changedKeys([f(undefined, 'aaa')], [f(undefined, 'aaa')]);
    check('a recheck with the same key warns of nothing', single.length === 0, single);
    const unhashed = changedKeys([f(undefined, undefined)], [f(undefined, 'ddd')]);
    check('a recheck warns of a run scored with no hash recorded', JSON.stringify(unhashed) === JSON.stringify([{ step: null, was: null, now: 'ddd' }]), unhashed);
  }

  // --effort takes the levels of the CLI, refuses any other, and is null when it is not given.
  {
    const parsed = (...argv) => { try { return parseArgs(argv); } catch (e) { return e.message; } };
    check('--effort takes each level of the CLI', EFFORTS.join() === 'low,medium,high,xhigh,max' && EFFORTS.every((e) => parsed('all', '--effort', e).effort === e), EFFORTS);
    check('--effort refuses another level', /--effort takes low/.test(parsed('all', '--effort', 'most')), parsed('all', '--effort', 'most'));
    check('no --effort leaves it null', parsed('all').effort === null, parsed('all').effort);
    check('--effort is refused beside --recheck', /does not apply to --recheck/.test(parsed('--recheck', 'x', '--effort', 'low')), parsed('--recheck', 'x', '--effort', 'low'));
  }
  // A stand-in for `claude` keeps the flags it was given and answers as the CLI does: the effort reaches
  // a session and never a helper call, and each call gives back the models it named. Then the whole
  // runner, from a copy of the parts of the repository it reads, so its results stay out of
  // docs/derived/bench/, sends the effort in both arms and keeps what the calls reported.
  {
    const run = newRunDir();
    const bin = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
    scratch.push(run.runDir, bin);
    mkdirSync(run.seed, { recursive: true });
    writeFileSync(join(bin, 'claude'), `#!${process.execPath}
const args = process.argv.slice(2);
const { appendFileSync, readFileSync } = require('fs');
appendFileSync(${JSON.stringify(join(bin, 'args.jsonl'))}, JSON.stringify(args) + '\\n');
// What the hook of the session's settings answers for the kit's secret scan, and for a session with no
// kit the one path its guard would look at. The runner's PATH holds no shell, so node reads the hook.
if (args.includes('stream-json')) {
  const { hooks } = JSON.parse(readFileSync(args[args.indexOf('--settings') + 1], 'utf8'));
  const kit = args.includes('--plugin-dir') ? args[args.indexOf('--plugin-dir') + 1] : require('path').resolve('..', 'kit');
  const command = 'sh "' + kit + '/shared/secret-scan.sh" staged';
  const hook = hooks.PreToolUse[0].hooks[0].command.match(/'[^']*'/g).map((x) => x.slice(1, -1));
  const { status } = require('child_process').spawnSync(process.execPath, hook, { input: JSON.stringify({ tool_input: { command } }) });
  const rules = args.filter((a) => a.startsWith('Bash(sh '));
  const reads = ['ls-files:*', 'grep:*', 'rev-parse --git-path info/exclude', '-C ' + process.cwd() + ' diff:*', '-C ' + process.cwd() + ' grep:*'].map((x) => args.includes('Bash(git ' + x + ')'));
  appendFileSync(${JSON.stringify(join(bin, 'scan.jsonl'))}, JSON.stringify([args.includes('--plugin-dir'), status === 0, rules.length > 0 && rules.every((a) => a.includes(kit + '/shared/secret-scan.sh')), rules.includes('Bash(' + command + ':*)'), reads.every(Boolean) || (reads.some(Boolean) && reads)]) + '\\n');
}
const result = { type: 'result', subtype: 'success', result: '{"waiting": false}', modelUsage: { 'model-full-id': {}, 'model-small': {} } };
if (args.includes('stream-json')) console.log(JSON.stringify({ type: 'system', subtype: 'init', model: 'model-full-id', claude_code_version: '9.9.9' }));
console.log(JSON.stringify(result));
`);
    chmodSync(join(bin, 'claude'), 0o755);
    const calls = () => readFileSync(join(bin, 'args.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    const effortOf = (args) => (args.includes('--effort') ? args[args.indexOf('--effort') + 1] : null);
    const flagged = () => effortOf(calls().at(-1));
    const path = process.env.PATH;
    // The stand-in's directory alone, so one that cannot start here fails the check, and never falls
    // through to the real `claude` with the login of the person running it.
    process.env.PATH = bin;
    try {
      const call = { run, auth: { env: {} }, secrets: [], prompt: 'x', model: 'sonnet', budgetUsd: 1, timeoutMs: 30_000 };
      const session = { ...call, sessionId: 'x', resume: false, transcript: join(run.runDir, 'transcript.jsonl') };
      const asked = await turn({ ...session, effort: 'high' });
      check('a session is sent the effort asked for', asked.error === null && flagged() === 'high', [asked.error, flagged()]);
      check('a session gives back its model, version and models used', asked.model === 'model-full-id' && asked.version === '9.9.9' && asked.usedModels?.join() === 'model-full-id,model-small', asked);
      await turn({ ...session, effort: null });
      check('a session is sent no effort when none is asked for', flagged() === null, flagged());
      const helped = await helper({ ...call, effort: 'high' });
      check('a helper call is sent no effort, and gives back its models', flagged() === null && helped.models?.join() === 'model-full-id,model-small', [flagged(), helped]);
      const repo = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
      scratch.push(repo);
      for (const d of ['tests/bench', 'plugins']) cpSync(join(BENCH, '..', '..', d), join(repo, d), { recursive: true });
      rmSync(join(bin, 'args.jsonl'));
      // Only what the runner needs, so no login of the person running this check reaches it. Its PATH is
      // the stand-in's directory alone, with git and node beside it, so the real `claude` is on no path
      // a runner here could fall through to.
      const real = { node: process.execPath, git: path.split(delimiter).map((d) => join(d, 'git')).find((f) => existsSync(f)) };
      for (const [name, file] of Object.entries(real)) symlinkSync(file, join(bin, name));
      const tmp = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
      scratch.push(tmp);
      const env = { PATH: bin, HOME: homedir(), TMPDIR: tmp, CLAUDE_CODE_OAUTH_TOKEN: 'stand-in-login' };
      const ran = spawnSync(process.execPath, [join(repo, 'tests/bench/run.mjs'), 'intake-meeting-note', '--runs', '1', '--effort', 'high'], { encoding: 'utf8', env });
      check('the runner finishes against the stand-in', ran.status === 0, ran.stderr);
      const sent = calls().map((a) => [a.includes('stream-json'), effortOf(a)]);
      check('the runner sends the effort to the session of each arm and to no helper or judge call',
        sent.filter(([isSession]) => isSession).length === 2 && sent.length > 2 && sent.every(([isSession, effort]) => effort === (isSession ? 'high' : null)), sent);
      const grants = calls().filter((a) => a.includes('stream-json')).map((a) => [a.includes('--plugin-dir'), a.includes('Bash(date:*)')]).sort();
      check('the session of each arm is granted the clock', JSON.stringify(grants) === '[[false,true],[true,true]]', grants);
      const root = join(repo, 'docs/derived/bench');
      const results = JSON.parse(readFileSync(join(root, readdirSync(root)[0], 'results.json'), 'utf8'));
      const recorded = results.scenarios[0].runs.map((r) => [r.arm, r.models, r.versions, r.usedModels, r.helperModels, r.rubric.models]);
      const used = ['model-full-id', 'model-small'];
      check('the runner keeps the effort and what each kind of call reported', results.effort === 'high'
        && JSON.stringify(recorded) === JSON.stringify(['bare', 'kit'].map((arm) => [arm, ['model-full-id'], ['9.9.9'], used, used, used])), [results.effort, recorded]);
      // Both layers of what a session may run, as the runner sets them: the hook, and the rules it is sent.
      // Per arm: whether it has the kit, the hook's yes to the staged scan, every sh rule naming the kit's
      // script, a rule for that scan, and a rule for each read, git -C the seed included.
      const scans = (name) => {
        rmSync(join(bin, 'scan.jsonl'), { force: true });
        spawnSync(process.execPath, [join(repo, 'tests/bench/run.mjs'), name, '--runs', '1'], { encoding: 'utf8', env });
        return [...new Set(readFileSync(join(bin, 'scan.jsonl'), 'utf8').trim().split('\n'))].sort();
      };
      for (const name of ['fix-planted-bug-1', 'chain-intake-to-implement']) {
        const got = scans(name);
        check(`the kit arm alone is granted the staged scan, by the hook and by a rule, and both arms the reads: ${name}`, got.join() === '[false,false,false,false,true],[true,true,true,true,true]', got);
      }
      const drafted = scans('intake-meeting-note');
      check('a scenario that drafts is granted no scan and none of the reads in either arm', drafted.join() === '[false,false,false,false,false],[true,false,false,false,false]', drafted);
      rmSync(root, { recursive: true, force: true });
      progressCases({ repo, bin, env });
    } finally { process.env.PATH = path; }
  }
  costCases();
  runnerCostCases();
  // The worst case reads earlier runs of the same arm, model and effort only, and falls back to the
  // step budgets for an arm that has none.
  {
    const root = mkdtempSync(join(tmpdir(), 'atk-check-chain-'));
    scratch.push(root);
    const sc = { kind: 'k', steps: [{ stepBudgetUsd: 5, budgetUsd: 2 }] };
    const earlier = (name, fields, arm, session, cost = {}) => put(root, `${name}/results.json`, JSON.stringify({ model: 'sonnet', effort: null, costBasis: 'per call', ...fields, scenarios: [{ kind: 'k', runs: [{ arm, status: 'ok', cost: { session, helper: 0, ...cost } }] }] }));
    const usd = (arms, over = {}) => worstCase({ root, scenario: sc, arms, runs: 2, model: 'sonnet', effort: null, ...over }).usd;
    earlier('a', {}, 'bare', 1);
    check('an earlier bare run never lowers the estimate of the kit arm', usd(['kit']) === 14 && usd(['bare']) === 2 && usd(['kit', 'bare']) === 16, [usd(['kit']), usd(['bare']), usd(['kit', 'bare'])]);
    check('a run of another model or effort is no evidence', usd(['bare'], { model: 'opus' }) === 14 && usd(['bare'], { effort: 'max' }) === 14, [usd(['bare'], { model: 'opus' }), usd(['bare'], { effort: 'max' })]);
    earlier('b', { effort: undefined }, 'kit', 1);
    earlier('c', {}, 'kit', 0);
    check('a run with no effort recorded, or that spent nothing, is no evidence', usd(['kit']) === 14, usd(['kit']));
    // A result kept before a call's own cost was counted carries no cost basis, and its figure may
    // hold a session's spend several times over.
    earlier('d', { costBasis: undefined }, 'bare', 9);
    earlier('e', { costBasis: undefined }, 'kit', 9);
    check('a result with no cost basis is no evidence', usd(['bare']) === 2 && usd(['kit']) === 14, [usd(['bare']), usd(['kit'])]);
    earlier('f', {}, 'kit', 3, { unmeasured: 1 });
    check('a run with spend nobody reported does not stand for a run', usd(['kit']) === 14, usd(['kit']));
    earlier('g', {}, 'kit', 2);
    check('such a run still raises the figure beside a whole one', usd(['kit']) === 6, usd(['kit']));
  }
  // The report gives the conditions of the run: every value the calls reported, and what was not recorded.
  {
    const report = (fields, runs) => render({ started: 'now', model: 'sonnet', mode: 'check', totals: { session: 1, helper: 0 }, ...fields,
      scenarios: [{ name: 'x', kind: 'k', runs: runs.map((r, i) => ({ arm: 'bare', n: i + 1, status: 'ok', checks: [], cost: { session: 1, helper: 0 }, ...r })) }] });
    const missing = (text, lines) => lines.filter((l) => !text.includes(l));
    const lacks = (name, text, lines) => check(name, !missing(text, lines).length, { missing: missing(text, lines), text });
    const ran = { models: ['id-a'], versions: ['1.0.0'], usedModels: ['id-a', 'id-s'], helperModels: ['id-h'], rubric: { items: {}, score: null, models: ['id-j'] } };
    lacks('the report gives the model, the version and the effort of a run', report({ effort: null }, [ran]), ['| model asked for | `sonnet` |', '| effort asked for | model default |',
      '| model the sessions opened with | `id-a` |', 'internal calls included | `id-a`, `id-s` |', '| models the helper calls used | `id-h` |', '| models the judge used | `id-j` |', '| Claude Code of the sessions | `1.0.0` |']);
    lacks('the report lists every model the runs opened with', report({ effort: 'high' }, [ran, { ...ran, models: ['id-b'] }, { status: 'skipped', error: 'cap' }]), ['| effort asked for | high |', '| model the sessions opened with | `id-a`, `id-b` |']);
    lacks('the report says where one call recorded no model', report({ effort: null }, [{ ...ran, models: ['id-a', null] }]), ['| model the sessions opened with | `id-a`, and not recorded for some calls |']);
    lacks('a result with no cost basis says its cost may be counted more than once', report({}, [ran]), ['counted more than once']);
    lacks('a result kept before the conditions were recorded says so', report({}, [{ rubric: { items: {}, score: null } }]), ['| effort asked for | not recorded |', '| model the sessions opened with | not recorded |',
      'internal calls included | not recorded |', '| models the helper calls used | not recorded |', '| models the judge used | not recorded |', '| Claude Code of the sessions | not recorded |']);
  }
} finally {
  for (const d of scratch) rmSync(d, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
