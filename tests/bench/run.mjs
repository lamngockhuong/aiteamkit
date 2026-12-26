// The atk benchmark runner. Runs a scenario's steps in a fresh seed of a sample project, with the kit
// loaded and without it, each step a session of its own, plays the people between turns, approves an
// artifact between steps as its approver would, checks the result by code and by a judged rubric, and writes results.json and report.md under docs/derived/bench/, which git ignores.
// docs/records/design/261105-0300-atk-benchmark.md is the design; ADR 0014 says why it lives here.
//
// It costs money: every session and helper call is a paid model call. It is run by hand only, never
// by tests/verify.sh, and --dry-run, which builds the seeds and prints the plan and the worst case,
// starts no session. --max-cost-usd stops launching runs once the finished ones have spent it; a run
// already going finishes. --recheck runs the checks, the judge and the report again on a finished run
// without starting a skill session; it pays only for the judge's votes, and never rewrites
// results.json.
//
// While it runs it says on standard error where each run is, per lib/progress.mjs; standard output
// carries the path of each report alone.
//
// Usage: node tests/bench/run.mjs <scenario|all> [--runs n] [--arms kit,bare] [--model id]
//        [--effort low|medium|high|xhigh|max] [--max-cost-usd n] [--parallel n] [--timeout s] [--dry-run]
//        node tests/bench/run.mjs --recheck <results-dir>

import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TRACE_GRANTS, changedKeys, checksOf, declaredChecks, gateChecks, judgedGateChecks, rubricJudged, snapshot, tips } from './lib/checks.mjs';
import { CLOCK_GRANTS, kindGrants, seedGrants } from './lib/bash-guard.mjs';
import { DEFAULTS, MAX_RUNS, UsageError, parseArgs } from './lib/cli.mjs';
import { COST_BASIS } from './lib/cost.mjs';
import { worstCase } from './lib/estimate.mjs';
import { credentials, gitEnv, kitCopy, newRunDir, secretsOf, sweepStale, PREFIX } from './lib/isolate.mjs';
import { judgeRubric, unjudgedGates } from './lib/judge.mjs';
import { count, during, print, took } from './lib/progress.mjs';
import { write as writeReport, render, usd } from './lib/report.mjs';
import { answer, classify, consentTurn } from './lib/responder.mjs';
import { afterStep, assembledValues, buildSeed, keepResults, resolvePaths } from './lib/seed.mjs';
import { keep, turn } from './lib/session.mjs';

const BENCH = dirname(fileURLToPath(import.meta.url));
const REPO = resolve(BENCH, '..', '..');
const KIT = join(REPO, 'plugins', 'atk');
const RESULTS_ROOT = join(REPO, 'docs', 'derived', 'bench');

class Refusal extends Error {}

const rel = (p) => relative(REPO, p);
const stamp = () => new Date().toISOString().replace(/^\d\d(\d\d)-(\d\d)-(\d\d)T(\d\d):(\d\d).*/, '$1$2$3-$4$5');

function loadScenario(name) {
  const path = join(BENCH, 'scenarios', `${name}.json`);
  if (!/^[a-z0-9-]+$/.test(name) || !existsSync(path)) throw new Refusal(`no scenario ${name} in tests/bench/scenarios/`);
  const sc = JSON.parse(readFileSync(path, 'utf8'));
  const fixtureDir = join(BENCH, 'fixtures', sc.fixture || '');
  if (!sc.fixture || !existsSync(join(fixtureDir, 'history.json'))) throw new Refusal(`${name}: no fixture ${sc.fixture}`);
  if (!Array.isArray(sc.steps) || !sc.steps.length) throw new Refusal(`${name}: no steps`);
  if (sc.runs !== undefined && !(Number.isInteger(sc.runs) && sc.runs >= 1 && sc.runs <= MAX_RUNS)) throw new Refusal(`${name}: runs must be 1 to ${MAX_RUNS}`);
  if (sc.arms !== undefined && !(Array.isArray(sc.arms) && sc.arms.length && sc.arms.every((a) => DEFAULTS.arms.includes(a)) && new Set(sc.arms).size === sc.arms.length)) {
    throw new Refusal(`${name}: arms must be kit, bare or both, each once`);
  }
  // A step may ask a person something; with no fact sheet the responder could only invent.
  for (const s of sc.steps) {
    const after = s.after || [];
    for (const e of after) {
      if (!(['commit', 'push'].includes(e.consent) || (typeof e.approve === 'string' && e.approve))) throw new Refusal(`${name}: an after entry is a consent of commit or push, or an approve with a path`);
    }
    // A step's files are kept before its first approval, so a consent turn after one would go unread.
    const firstApproval = after.findIndex((e) => e.approve);
    if (firstApproval >= 0 && after.slice(firstApproval).some((e) => e.consent)) throw new Refusal(`${name}: a consent comes before an approve in a step's after, never after it`);
  }
  const asks = sc.steps.some((s) => s.questions !== false);
  if (asks && !(sc.facts && existsSync(join(BENCH, sc.facts)))) throw new Refusal(`${name}: a step may ask questions and the scenario has no fact sheet`);
  return { ...sc, fixtureDir };
}

function scenarioNames(target) {
  if (target !== 'all') return [target];
  return readdirSync(join(BENCH, 'scenarios')).filter((f) => f.endsWith('.json')).map((f) => basename(f, '.json')).sort();
}

// The turns a step may take: its own limit, and one more for each consent it gives.
const baseTurns = (step) => step.maxTurns ?? DEFAULTS.maxTurns;
const turnsOf = (step) => baseTurns(step) + (step.after || []).filter((e) => e.consent).length;

function plan(scenarios, opts) {
  return scenarios.map((sc) => {
    const runs = opts.runs ?? sc.runs ?? DEFAULTS.runs;
    const arms = opts.arms ?? sc.arms ?? DEFAULTS.arms;
    const worst = worstCase({ root: RESULTS_ROOT, scenario: sc, arms, runs, model: opts.model, effort: opts.effort });
    // Each turn may take the timeout; beside it a classify and an answer, each a helper call of up
    // to two attempts of 180 s; one more classify where a step runs out of turns; and the judge's
    // votes, run at once, of two attempts each.
    const helperCall = 2 * 180;
    const runSeconds = sc.steps.reduce((s, st) => s + turnsOf(st) * (opts.timeout + 2 * helperCall) + helperCall, 0) + helperCall;
    return { sc, runs, arms, sessions: runs * arms.length, worstUsd: worst.usd, runSeconds, basis: worst.basis };
  });
}

// `wait` makes the judge's call, saying so in a run; a recheck passes none and says nothing.
async function score({ out, record, scenario, ctx, logins = ctx?.secrets || [], wait = (_, work) => work() }) {
  // The planted values are derived again from the fixture, and the login tokens are the ones this
  // process knows; neither is stored with the results.
  const planted = assembledValues(scenario.fixtureDir);
  record.checks = [...gateChecks({ dir: out, run: record, scenario, planted, logins }),
    ...declaredChecks({ dir: out, run: record, scenario, fixtureDir: scenario.fixtureDir })];
  for (const c of record.checks) if (c.file) c.file = rel(c.file);
  // The trace the report points at is the one the trace check read.
  record.trace = record.checks.find((c) => c.type === 'trace' && c.file)?.file ?? null;
  const rubric = checksOf(scenario).find((c) => c.type === 'rubric');
  const { judged, step, why } = rubricJudged(scenario, record);
  if (rubric && judged) {
    record.rubric = await wait("the judge's votes", () => judgeRubric({ dir: out, run: record, check: rubric, fixtureDir: scenario.fixtureDir, benchDir: BENCH, ctx, step }));
    record.cost.helper += record.rubric.cost;
    record.checks.push(...judgedGateChecks(record.rubric.gates));
  } else if (rubric) {
    record.checks.push(...judgedGateChecks(unjudgedGates({ check: rubric, benchDir: BENCH, why })));
  }
}

async function runOne({ scenario, arm, n, runs, label, opts, auth, secrets, resultsDir }) {
  const out = join(resultsDir, `${arm}-${n}`);
  mkdirSync(out, { recursive: true });
  const transcript = join(out, 'transcript.jsonl');
  const record = { arm, n, status: 'ok', error: null, cost: { session: 0, helper: 0 }, wallMs: 0, turns: 0, denials: [], consents: [], toolCalls: {}, lastText: '',
    // What the calls themselves reported, apart from the model and effort asked for.
    models: [], versions: [], usedModels: [], helperModels: [],
    steps: scenario.steps.map((s) => ({ skill: s.skill || null, status: 'not run', error: null, cost: 0, turns: 0 })),
    stepStarts: [], approvals: [], runnerEdits: [] };
  const run = newRunDir(scenario.kind);
  const ctx = { run, auth, secrets };
  const facts = scenario.facts ? readFileSync(join(BENCH, scenario.facts), 'utf8') : '';
  const started = Date.now();
  const wait = (what, work) => during(label, what, work);
  let before = null;
  try {
    ({ before } = buildSeed({ fixtureDir: scenario.fixtureDir, scenario, runDir: run.runDir, gitEnv: gitEnv(run) }));
    // The kit is loaded from a copy in the run directory, since the session is denied the repository.
    const pluginDir = arm === 'kit' ? kitCopy(run, KIT) : null;
    const granted = [...(scenario.allowedTools || []), ...CLOCK_GRANTS, ...(arm === 'kit' ? TRACE_GRANTS : []), ...kindGrants(scenario.kind, pluginDir)];
    const allowed = [...new Set([...granted, ...seedGrants(scenario.kind, granted, run.seed)])];
    // Each step is a session of its own in the same seed, as a person invoking the next skill starts
    // a new conversation. A step that ends in error stops the chain; the steps after it stay not run.
    const chain = scenario.steps.length > 1;
    for (const [i, step] of scenario.steps.entries()) {
      const st = record.steps[i];
      st.status = 'running';
      const skill = step.skill ? ` (${step.skill})` : '';
      const stepName = `step ${i + 1} of ${scenario.steps.length}${skill}`;
      print(label, `run ${n} of ${runs} ${i ? 'moves on to' : 'started,'} ${stepName}`);
      // Nothing has changed before the first step, so its snapshot is known without reading the seed.
      record.stepStarts.push(i ? snapshot(run.seed, before) : {});
      const sessionId = randomUUID();
      st.sessionId = sessionId;
      let resumed = false;
      const stepBudget = step.stepBudgetUsd ?? DEFAULTS.stepBudgetUsd;
      // Calls made in this step; st.turns counts the model's own turns inside them.
      let calls = 0;
      const say = async (prompt) => {
        const t = await wait(`turn ${calls + 1} of ${stepName}`, () => turn({ run, auth, secrets, prompt, sessionId, resume: resumed, model: opts.model, effort: opts.effort, allowedTools: allowed,
          pluginDir, budgetUsd: step.budgetUsd ?? DEFAULTS.budgetUsd, timeoutMs: opts.timeout * 1000, transcript }));
        resumed = true;
        calls++;
        st.cost += t.cost;
        st.turns += t.turns;
        record.cost.session += t.cost;
        if (t.unmeasured) record.cost.unmeasured = (record.cost.unmeasured || 0) + 1;
        record.turns += t.turns;
        keep(record.models, [t.model]);
        keep(record.versions, [t.version]);
        keep(record.usedModels, t.usedModels);
        record.denials.push(...t.denials);
        for (const u of t.toolUses) record.toolCalls[u.name] = (record.toolCalls[u.name] || 0) + 1;
        record.lastText = t.lastText;
        st.lastText = t.lastText;
        print(label, `turn ${calls} of ${stepName} ${t.error ? 'failed' : 'answered'}, ${took(Date.now() - started)} into the run, ${usd(record.cost.session + record.cost.helper)} so far`);
        if (t.error) throw new Error(t.error);
        if (st.cost > stepBudget) throw new Error(`the step spent ${st.cost.toFixed(2)} USD, over its budget of ${stepBudget} USD`);
      };
      const ask = async () => {
        const v = await wait('a helper call, whether the agent asks something', () => classify(ctx, record.lastText));
        record.cost.helper += v.cost;
        keep(record.helperModels, v.models);
        if (v.error) throw new Error(v.error);
        return v;
      };
      // Answers questions until the agent stops asking or the turns run out. A step that runs out
      // while the agent still waits is marked, so it never reads as one that finished.
      const converse = async (limit) => {
        if (step.questions === false) return;
        while (calls < limit) {
          const v = await ask();
          if (!v.waiting) return;
          const a = await wait('an answer to the agent', () => answer(ctx, facts, v));
          record.cost.helper += a.cost;
          // "Not yet." is answered with no call, so it leaves no model.
          if (a.models.length) keep(record.helperModels, a.models);
          if (a.error) throw new Error(a.error);
          await say(a.text || 'I do not know; that is for Bench Lead.');
        }
        if ((await ask()).waiting) record.turnsExhausted = true;
      };
      try {
        await say(resolvePaths(run.seed, `${arm === 'kit' ? step.kitPrefix || '' : ''}${step.prompt}`));
        await converse(baseTurns(step));
        await afterStep({ record, seed: run.seed, out, before, step, i, arm, chain, consent: async (kind) => {
          record.consents.push({ kind, refs: tips(run.seed, gitEnv(run)) });
          await say(consentTurn(kind));
          await converse(turnsOf(step));
        } });
        st.status = 'ok';
      } catch (e) {
        st.status = 'error';
        st.error = e.message;
        throw scenario.steps.length > 1 ? new Error(`step ${i + 1}${skill}: ${e.message}`) : e;
      }
    }
  } catch (e) {
    record.status = 'error';
    record.error = e.message;
  }
  record.wallMs = Date.now() - started;
  // Keeping and scoring read what the session left, which can be anything; a failure there ends this
  // run as an error and never the runs beside it.
  try {
    if (before) {
      keepResults(run.runDir, run.seed, out, before);
      writeFileSync(join(out, 'run.json'), `${JSON.stringify(record, null, 2)}\n`);
      print(label, 'checking what the run left');
      await score({ out, record, scenario, ctx, wait });
    }
  } catch (e) {
    record.status = 'error';
    record.error = `${record.error ? `${record.error}; then ` : ''}keeping or checking the run failed: ${e.message}`;
    record.checks ??= [];
  }
  rmSync(run.runDir, { recursive: true, force: true });
  record.transcript = rel(transcript);
  record.trace ??= null;
  record.checks ??= [];
  const { lastText, ...kept } = record;
  kept.steps = kept.steps.map(({ lastText: _, ...st }) => st);
  return kept;
}

async function pool(items, size, work) {
  const out = new Array(items.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      out[i] = await work(items[i], i);
    }
  }));
  return out;
}

function resultsDirFor(name, at) {
  let dir = join(RESULTS_ROOT, `${at}-${name}`);
  for (let i = 2; existsSync(dir); i++) dir = join(RESULTS_ROOT, `${at}-${name}-${i}`);
  mkdirSync(dir, { recursive: true });
  return dir;
}

function login(worstSeconds) {
  const auth = credentials(worstSeconds);
  if (!auth) throw new Refusal('no CLAUDE_CODE_OAUTH_TOKEN or ANTHROPIC_API_KEY in the environment and no saved login');
  if (auth.how === 'expiring') throw new Refusal(`the saved login expires in ${auth.minutesLeft} minutes, before this run could end (up to ${Math.ceil(worstSeconds / 60)}); set CLAUDE_CODE_OAUTH_TOKEN from claude setup-token, or wait for the saved login to be refreshed, then start again`);
  return auth;
}

async function main() {
  // A reader that leaves early, as `2>&1 | head` does, must not end a paid run.
  for (const stream of [process.stdout, process.stderr]) stream.on('error', () => {});
  const opts = parseArgs(process.argv.slice(2));
  if (opts.recheck) return recheck(opts);
  const scenarios = scenarioNames(opts.target).map(loadScenario);
  const planned = plan(scenarios, opts);
  const worst = planned.reduce((s, p) => s + p.worstUsd, 0);
  if (opts.dryRun) {
    for (const p of planned) {
      const run = newRunDir(p.sc.kind);
      buildSeed({ fixtureDir: p.sc.fixtureDir, scenario: p.sc, runDir: run.runDir, gitEnv: gitEnv(run) });
      rmSync(run.runDir, { recursive: true, force: true });
      process.stdout.write(`${p.sc.name}: seed of ${p.sc.fixture} built, ${p.runs} runs x ${p.arms.join(',')} = ${p.sessions} runs of ${p.sc.steps.length} step(s), a session each, model ${opts.model}, effort ${opts.effort || 'model default'}; worst case ${p.worstUsd.toFixed(2)} USD (${p.basis})\n`);
    }
    process.stdout.write(`total worst case ${usd(worst)}${opts.maxCostUsd ? `, capped by --max-cost-usd at ${opts.maxCostUsd} USD for what is launched` : ''}; no session started\n`);
    return;
  }
  const worstSeconds = planned.reduce((s, p) => s + Math.ceil(p.sessions / opts.parallel) * p.runSeconds, 0);
  const auth = login(worstSeconds);
  const secrets = secretsOf(auth);
  sweepStale(PREFIX);
  const at = stamp();
  const began = Date.now();
  const total = planned.reduce((s, p) => s + p.sessions, 0);
  const ended = { ok: 0, error: 0, skipped: 0 };
  let spent = 0;
  print('bench:', `${count(planned.length, 'scenario')}, ${count(total, 'run')}, model ${opts.model}, effort ${opts.effort || 'model default'}, worst case ${usd(worst)}, ${opts.maxCostUsd ? `--max-cost-usd ${opts.maxCostUsd}` : 'no --max-cost-usd'}`);
  for (const p of planned) {
    const resultsDir = resultsDirFor(p.sc.name, at);
    const jobs = [];
    for (let n = 1; n <= p.runs; n++) for (const arm of p.arms) jobs.push({ arm, n });
    const { fixtureDir, ...scenarioKept } = p.sc;
    const results = { started: new Date().toISOString(), model: opts.model, effort: opts.effort, costBasis: COST_BASIS, mode: 'run', scenarioFile: scenarioKept,
      totals: { session: 0, helper: 0 }, scenarios: [{ name: p.sc.name, kind: p.sc.kind, runs: [] }] };
    // Written again after every run, so an interrupted scenario still records what it spent.
    const save = (r) => {
      results.scenarios[0].runs.push(r);
      results.scenarios[0].runs.sort((a, b) => a.n - b.n || a.arm.localeCompare(b.arm));
      results.totals.session += r.cost.session;
      results.totals.helper += r.cost.helper;
      writeReport(resultsDir, results, 'results.json');
    };
    await pool(jobs, opts.parallel, async ({ arm, n }) => {
      const label = `[${p.sc.name} ${arm} ${n}]`;
      const end = (r) => {
        const cost = r.cost.session + r.cost.helper;
        spent += cost;
        ended[r.status]++;
        const done = ended.ok + ended.error + ended.skipped;
        print(label, `${r.status}${r.error ? `: ${r.error}` : ''}, ${usd(cost)}; ${done} of ${total} runs done, ${usd(spent)} in all`);
        return save(r);
      };
      // The cap stops launching runs; one already running finishes and is counted.
      if (opts.maxCostUsd && spent >= opts.maxCostUsd) return end({ arm, n, status: 'skipped', error: `--max-cost-usd ${opts.maxCostUsd} reached`, cost: { session: 0, helper: 0 }, checks: [], transcript: null });
      return end(await runOne({ scenario: p.sc, arm, n, runs: p.runs, label, opts, auth, secrets, resultsDir }));
    });
    process.stdout.write(`${rel(join(resultsDir, 'report.md'))}\n`);
  }
  print('bench:', `finished ${count(total, 'run')}: ${ended.ok} ok, ${ended.error} in error, ${ended.skipped} skipped; ${usd(spent)} in all, ${took(Date.now() - began)}`);
}

// Runs the checks, the judge and the report again on a finished results directory, starting no
// skill session. Writes recheck.json and a fresh report.md; results.json is left as it was.
async function recheck(opts) {
  const dir = resolve(opts.recheck);
  const results = JSON.parse(readFileSync(join(dir, 'results.json'), 'utf8'));
  let auth = null;
  let ctx = null;
  let judgeCost = 0;
  for (const sc of results.scenarios) {
    // The scenario as it is now, so a check written since can be tried on a finished run; when it no
    // longer matches the one that ran, the recheck says so.
    const scenario = loadScenario(sc.name);
    const { fixtureDir, ...now } = scenario;
    if (results.scenarioFile && JSON.stringify(now) !== JSON.stringify(results.scenarioFile)) {
      process.stderr.write(`bench: ${sc.name} has changed since this run; the recheck uses the scenario as it is now\n`);
    }
    const needsJudge = checksOf(scenario).some((c) => c.type === 'rubric');
    if (needsJudge && !ctx) {
      auth = login(3600);
      ctx = { run: newRunDir(), auth, secrets: secretsOf(auth) };
    }
    // With no judge to call, the login tokens are still looked for in what the run left; a saved
    // login within five minutes of its expiry gives none, and the leak check then says so.
    const logins = ctx?.secrets || secretsOf(credentials(0) || {});
    for (const r of sc.runs) {
      const out = join(dir, `${r.arm}-${r.n}`);
      if (!existsSync(join(out, 'run.json'))) continue;
      const record = JSON.parse(readFileSync(join(out, 'run.json'), 'utf8'));
      record.cost.helper = 0;
      await score({ out, record, scenario, ctx, logins });
      judgeCost += record.rubric?.cost || 0;
      if (r.rubric?.material !== record.rubric?.material && record.rubric) {
        process.stderr.write(`bench: ${sc.name} ${r.arm} ${r.n}: the judge now reads ${record.rubric.material}, the run was judged on ${r.rubric?.material || 'files and the last message only'}\n`);
      }
      for (const k of changedKeys(r.checks, record.checks)) {
        process.stderr.write(`bench: ${sc.name} ${r.arm} ${r.n}${k.step ? ` step ${k.step}` : ''}: the answer key has changed since this run was scored (${k.was || 'no hash recorded'}, now ${k.now || 'none'})\n`);
      }
      Object.assign(r, { checks: record.checks, rubric: record.rubric });
    }
  }
  const rechecked = { ...results, mode: `recheck of ${rel(dir)}`, rechecked: new Date().toISOString(), judgeCostUsd: judgeCost };
  writeFileSync(join(dir, 'recheck.json'), `${JSON.stringify(rechecked, null, 2)}\n`);
  writeFileSync(join(dir, 'report.md'), render(rechecked));
  process.stdout.write(`${rel(join(dir, 'report.md'))}; the judge cost ${judgeCost.toFixed(2)} USD\n`);
}

main().catch((e) => {
  const code = e instanceof UsageError || e instanceof Refusal ? 2 : 3;
  process.stderr.write(`bench: ${e.message}\n`);
  process.exit(code);
});
