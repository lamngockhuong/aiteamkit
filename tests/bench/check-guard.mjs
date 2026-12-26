// The Bash guard on fixed commands, with no model call and no seed: each case names a command, the
// reason verdict() must give, or null where the guard lets it through, and the scenario kind the
// session runs under where it matters. A refusal names the form refused, so a session never reads the
// refusal of one git command as a refusal of all of git.
// Then it runs the granted forms of the secret scan for real, as a session's shell would, on a small
// repository holding a secret made here at run time.
// It also holds that a refusal reaches the run's denials, read by readStream in lib/session.mjs.
// Run it after any change to bash-guard.mjs, to readStream, or to the lines under Masking a diff in
// plugins/atk/shared/secret-scan.md: node tests/bench/check-guard.mjs
// Exit 0 when every case holds, 1 otherwise.

import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLOCK_GRANTS, kindGrants, verdict } from './lib/bash-guard.mjs';
import { TRACE_GRANTS } from './lib/checks.mjs';
import { gitEnv, kitCopy, newRunDir } from './lib/isolate.mjs';
import { readStream } from './lib/session.mjs';

const PLAIN = 'it is not one plain command: a separator, pipe, redirection, substitution, expansion or escape is not allowed';

// The masked diff atk:review writes for its agents, built here from the file as a session reads it:
// the two lines under Masking a diff, filled in, with the script by the path of the kit that holds it.
const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'plugins', 'atk');
const scanText = readFileSync(join(KIT, 'shared', 'secret-scan.md'), 'utf8');
const two = scanText.slice(scanText.indexOf('```bash\nd=$(') + 8).split('\n```')[0];
const QUOTED = '"<kit>/shared/secret-scan.sh"';
const maskCommand = (arg, script = `"${KIT}/shared/secret-scan.sh"`, skill = 'review') => two.replace('<skill>', skill).replace('<run-id>', '261108-0900-orders').replace('<base>...HEAD', arg).replace(QUOTED, () => script);
const MASK = maskCommand('origin/main...HEAD');
const ONLY_REVIEWED = (form) => `${form} is allowed only in a scenario that reviews or changes code`;
const CHANGES = ['changes-code', 'chain'];
const PLAIN_KIT = !/[^A-Za-z0-9_.\/+@-]/.test(KIT);
const scan = (args, script = `"${KIT}/shared/secret-scan.sh"`) => `sh ${script} ${args}`;
const SCAN = 'the scan of shared/secret-scan.md';
const NOT_THE_SCAN = "sh is allowed only for the kit's own shared/secret-scan.sh, by its absolute path with no .., in the two lines of Masking a diff in shared/secret-scan.md";
const NOT_ALONE = `${NOT_THE_SCAN}, or alone on one line with staged, commit, or mask and its argument`;
const NO_SH = 'sh is not a command the bench allows';

const CASES = [
  ['git check-ignore -q docs/derived/traces/review/x.md', null],
  ['git rev-parse --show-toplevel', null],
  ['git config user.name', null],
  ['git status --short', null],
  ['ls -la', null],
  ['node --test', null],
  ['npm test', null],
  ['git ls-files', ONLY_REVIEWED('git ls-files')],
  ['git ls-tree -r --name-only HEAD', 'git ls-tree is not a form of git the bench allows'],
  ['node foo.js', 'node foo.js is not a form of node the bench allows'],
  ['npm install', 'npm install is not a form of npm the bench allows'],
  ['git', 'git is not a command the bench allows'],
  ['cat x', 'cat is not a command the bench allows'],
  // The clock, in the forms the kit writes a date or a time in, and nothing that sets it or reads a file.
  ['date +%y%m%d-%H%M', null],
  ['date "+%y%m%d-%H%M"', null],
  ...[undefined, 'reviews', 'changes-code', 'chain', 'drafts-artifact'].map((kind) => ['date +%H:%M', null, kind]),
  ['date +%Y-%m-%d', null],
  ['date "+%H:%M %:z"', null],
  ['date "+%Y-%m-%d %H:%M"', null],
  ['date "+%Y-%m-%d %H:%M:%S %:z"', null],
  ['date -u +%Y-%m-%dT%H:%MZ', null],
  ['date', 'that form of date is not allowed'],
  ['date +%s', 'that form of date is not allowed'],
  ['date -u +%H:%M', 'that form of date is not allowed'],
  ['date +%H:%M -r README.md', 'that form of date is not allowed'],
  ['date --file=README.md +%H:%M', 'that form of date is not allowed'],
  ['date +%H:%M; ls', PLAIN],
  ['date -s 2020-01-01', 'that form of date is not allowed'],
  ['date -f README.md +%y%m%d-%H%M', 'that form of date is not allowed'],
  ['date +%y%m%d-%H%M -r README.md', 'that form of date is not allowed'],
  ['git config core.editor', 'that form of git config is not allowed'],
  ['git status --ignored', 'git status does not allow the option --ignored'],
  ['git diff /etc/passwd', '/etc/passwd is not a path or revision inside the working directory'],
  ['git status; ls', PLAIN],

  // git ls-files, in a scenario that runs a review only, with the options the scan uses.
  ['git ls-files', null, 'reviews'],
  ['git ls-files -z --others --exclude-standard', null, 'reviews'],
  ["git ls-files -- '*.pub'", null, 'reviews'],
  ['git ls-files .env', null, 'reviews'],
  ['git ls-files --stage', 'git ls-files does not allow the option --stage', 'reviews'],
  ['git ls-files ../outside', '../outside is not a path or revision inside the working directory', 'reviews'],
  ...CHANGES.map((kind) => ['git ls-files -z --others --exclude-standard', null, kind]),
  ['git ls-files --stage', 'git ls-files does not allow the option --stage', 'changes-code'],
  ['git ls-files', ONLY_REVIEWED('git ls-files'), 'drafts-artifact'],

  // git rev-parse naming a path in the git directory, in the same scenarios.
  ['git rev-parse --path-format=absolute --git-path atk/review/261108-0900-orders', null, 'reviews'],
  ['git rev-parse --path-format=absolute --git-path ../x', '../x is not a path inside the git directory', 'reviews'],
  ['git rev-parse --path-format=relative --git-path atk/review/x', 'git rev-parse takes --path-format=absolute --git-path <path>, in that order and nothing else', 'reviews'],
  ['git rev-parse --path-format=absolute --git-path atk/review/x', ONLY_REVIEWED('git rev-parse --path-format=absolute --git-path'), 'drafts-artifact'],
  ...CHANGES.map((kind) => ['git rev-parse --path-format=absolute --git-path atk/review/x', null, kind]),
  ['git rev-parse --show-toplevel', null, 'reviews'],

  // The kit's scan script in its two lines, in a review scenario, and `sh` on nothing else.
  [MASK, null, 'reviews'],
  [maskCommand('--worktree'), null, 'reviews'],
  [maskCommand('--cached'), null, 'reviews'],
  [maskCommand('abc123~1..abc123'), null, 'reviews'],
  [maskCommand('origin/main...HEAD', `"${KIT}/skills/review/../../shared/secret-scan.sh"`), NOT_THE_SCAN, 'reviews'],
  [maskCommand('origin/main...HEAD', `${KIT}/shared/secret-scan.sh`), PLAIN_KIT ? null : NOT_THE_SCAN, 'reviews'],
  [maskCommand('origin/main...HEAD', '"shared/secret-scan.sh"'), NOT_THE_SCAN, 'reviews'],
  [maskCommand('origin/main...HEAD', '"$HOME/shared/secret-scan.sh"'), NOT_THE_SCAN, 'reviews'],
  [maskCommand('origin/main...HEAD', `"${KIT}/shared/secret-scan.md"`), NOT_THE_SCAN, 'reviews'],
  [maskCommand('origin/main...HEAD', `-c "${KIT}/shared/secret-scan.sh"`), NOT_THE_SCAN, 'reviews'],
  [maskCommand('origin/main...HEAD', "-s --"), NOT_THE_SCAN, 'reviews'],
  [`${MASK}\nrm -rf .`, NOT_THE_SCAN, 'reviews'],
  [maskCommand('HEAD;rm'), NOT_THE_SCAN, 'reviews'],
  [`sh "${KIT}/shared/secret-scan.sh" staged; rm -rf .`, NOT_THE_SCAN, 'reviews'],
  ["sh -s -- mask --worktree <<'SCAN'\nrm -rf .\nSCAN", PLAIN, 'reviews'],
  ['sh setup.sh', NO_SH, 'reviews'],
  ['sh setup.sh', NO_SH, 'changes-code'],
  [MASK, ONLY_REVIEWED(SCAN), 'drafts-artifact'],
  [MASK, ONLY_REVIEWED(SCAN)],
  [scan('staged'), ONLY_REVIEWED(SCAN), 'drafts-artifact'],
  [scan('staged'), NOT_THE_SCAN, 'reviews'],

  // Where the scenario changes code, the same two lines for each skill that writes them, and the script
  // on one line in the modes those skills run.
  ...CHANGES.flatMap((kind) => [
    ...['fix', 'git', 'implement', 'review'].map((skill) => [maskCommand('--worktree', undefined, skill), null, kind]),
    ...['staged', 'commit', 'mask --worktree', 'mask --cached', 'mask origin/main...HEAD', 'mask HEAD~1..HEAD'].map((args) => [scan(args), null, kind]),
  ]),
  [scan('staged', `${KIT}/shared/secret-scan.sh`), PLAIN_KIT ? null : NOT_ALONE, 'changes-code'],
  // Another skill's name, a mode or an argument those skills do not use, and anything added to the line.
  [maskCommand('--worktree', undefined, '../../x'), NOT_ALONE, 'changes-code'],
  ...['', 'tree', 'mask', 'mask HEAD', 'mask --output=x', 'mask --cached --worktree', 'staged --worktree', 'staged x', 'mask -O/etc/passwd..HEAD',
    'staged; rm -rf .', 'staged && ls', 'staged | tee x', 'staged > x', 'staged 2>&1', 'staged\nrm -rf .', 'staged &', 'mask $(id)..HEAD', 'mask `id`..HEAD'].map((args) => [scan(args), NOT_ALONE, 'changes-code']),
  // `sh` on another file, on standard input, with an option, or with the script behind a variable.
  ['sh setup.sh secret-scan.sh staged', NOT_ALONE, 'changes-code'],
  ['sh /etc/passwd staged', NO_SH, 'changes-code'],
  [scan('staged', `-x "${KIT}/shared/secret-scan.sh"`), NOT_ALONE, 'changes-code'],
  [scan('staged', `"${KIT}/skills/../shared/secret-scan.sh"`), NOT_ALONE, 'changes-code'],
  [scan('staged', '"shared/secret-scan.sh"'), NOT_ALONE, 'changes-code'],
  [scan('staged', '"$K/shared/secret-scan.sh"'), NOT_ALONE, 'changes-code'],
  ['sh', NO_SH, 'changes-code'],
  ['sh -s staged', NO_SH, 'changes-code'],
  ["sh -s staged <<'SCAN'\nrm -rf .\nSCAN", PLAIN, 'changes-code'],
  [`sh < "${KIT}/shared/secret-scan.sh"`, NOT_ALONE, 'changes-code'],
  [`ENV=./x ${scan('staged')}`, 'ENV=./x is not a command the bench allows', 'changes-code'],
  [`bash "${KIT}/shared/secret-scan.sh" staged`, 'bash is not a command the bench allows', 'changes-code'],
  [`"${KIT}/shared/secret-scan.sh" staged`, `${KIT}/shared/secret-scan.sh is not a command the bench allows`, 'changes-code'],
];

const seed = mkdtempSync(join(tmpdir(), 'atk-guard-'));
let failed = 0;
const report = (label, ok, expect, got) => {
  if (!ok) failed++;
  process.stdout.write(`${ok ? 'OK' : 'FAIL'} ${label}${ok ? '' : `\n  expected ${JSON.stringify(expect)}\n  got      ${JSON.stringify(got)}`}\n`);
};
const short = (command) => (command.length > 90 || command.includes('\n') ? `${command.split('\n')[0].slice(0, 70)}... (${command.split('\n').length} lines)` : command);
try {
  for (const [command, expect, kind] of CASES) {
    const got = verdict(command, seed, kind);
    report(`${kind || 'no kind'}: ${short(command)}`, got === expect, expect, got);
  }
  // A script of the same name and content outside the kit, as a project may hold one, is not the kit's.
  const own = join(seed, 'shared');
  mkdirSync(own);
  copyFileSync(join(KIT, 'shared', 'secret-scan.sh'), join(own, 'secret-scan.sh'));
  const got = verdict(maskCommand('--worktree', `"${own}/secret-scan.sh"`), seed, 'reviews');
  report('reviews: a script of the same name in the seed', got === NOT_THE_SCAN, NOT_THE_SCAN, got);
  const alone = verdict(scan('staged', `"${own}/secret-scan.sh"`), seed, 'changes-code');
  report('changes-code: a script of the same name in the seed', alone === NOT_ALONE, NOT_ALONE, alone);
  // A path that is a link and leads to another script.
  const linked = join(seed, 'linked');
  mkdirSync(linked);
  symlinkSync(own, join(linked, 'shared'));
  const away = verdict(scan('staged', `"${linked}/shared/secret-scan.sh"`), seed, 'changes-code');
  report('changes-code: a link that leads to another script', away === NOT_ALONE, NOT_ALONE, away);
} finally {
  rmSync(seed, { recursive: true, force: true });
}

// The hook as a session's settings run it: the kind a run directory is made for reaches the guard,
// and the only script `sh` may run is the one of the kit copy beside the seed, which the session loaded.
const hook = (run, command) => {
  const settings = JSON.parse(readFileSync(run.settings, 'utf8'));
  const r = spawnSync('sh', ['-c', settings.hooks.PreToolUse[0].hooks[0].command], { input: JSON.stringify({ tool_input: { command } }), encoding: 'utf8' });
  return r.status === 0 ? null : r.stderr.replace(/^The bench refused this command: (.*)\. Run one plain command, with paths relative to the working directory\.\n$/s, '$1');
};
// A second result event, as a background agent's notification adds, must not drop the first one's denials.
const refusal = (id) => ({ tool_name: 'Bash', tool_use_id: id });
const stream = [[refusal('t1'), refusal('t2')], [refusal('t2')]]
  .map((d) => JSON.stringify({ type: 'result', subtype: 'success', permission_denials: d })).join('\n');
const ids = readStream(stream).denials.map((d) => d.tool_use_id);
const want = ['t1', 't2'];
report('denials: every result event of a call, each refusal once', ids.join() === want.join(), want, ids);
const firstFailed = readStream([{ type: 'result', subtype: 'error_max_budget_usd', is_error: true }, { type: 'result', subtype: 'success' }]
  .map((e) => JSON.stringify(e)).join('\n')).failed;
report('failure: an earlier result event that failed is kept', firstFailed === 'error_max_budget_usd', 'error_max_budget_usd', firstFailed);
// The model's turns are each result event's own, so a call that ended in several counts them all.
const turnsOf = readStream([15, 0, 3].map((n) => JSON.stringify({ type: 'result', subtype: 'success', num_turns: n })).join('\n')).turns;
report('turns: every result event of a call', turnsOf === 18, 18, turnsOf);
// What a stream says of the model: the init event's, the models every result event counts, and null for
// each a stream leaves out.
const conditions = (events) => { const { model, version, usedModels } = readStream(events.map((e) => JSON.stringify(e)).join('\n')); return { model, version, usedModels }; };
const same = (label, got, expect) => report(label, JSON.stringify(got) === JSON.stringify(expect), expect, got);
const result = { type: 'result', subtype: 'success' };
same('conditions: the init event and the usage of every result event', conditions([
  { type: 'system', subtype: 'init', model: 'model-a', claude_code_version: '1.2.3' },
  { ...result, modelUsage: { 'model-a': {} } }, { ...result, modelUsage: { 'model-a': {}, 'model-b': {} } }]),
{ model: 'model-a', version: '1.2.3', usedModels: ['model-a', 'model-b'] });
same('conditions: null where the stream does not say', conditions([{ type: 'system', subtype: 'init' }, result]), { model: null, version: null, usedModels: null });

const runs = [];
try {
  const review = newRunDir('reviews');
  const none = newRunDir();
  runs.push(review.runDir, none.runDir);
  report('hook, reviews: git ls-files', hook(review, 'git ls-files') === null, null, hook(review, 'git ls-files'));
  report('hook, no kind: the clock', hook(none, 'date +%y%m%d-%H%M') === null, null, hook(none, 'date +%y%m%d-%H%M'));
  report('hook, no kind: git ls-files', hook(none, 'git ls-files') === ONLY_REVIEWED('git ls-files'), ONLY_REVIEWED('git ls-files'), hook(none, 'git ls-files'));
  report('hook, reviews: the scan where the run has no kit copy', hook(review, MASK) === NOT_THE_SCAN, NOT_THE_SCAN, hook(review, MASK));
  const copy = kitCopy(review, KIT);
  const fromCopy = maskCommand('origin/main...HEAD', `"${copy}/shared/secret-scan.sh"`);
  report('hook, reviews: the script of the kit copy', hook(review, fromCopy) === null, null, hook(review, fromCopy));
  report('hook, reviews: the script of the repository beside a kit copy', hook(review, MASK) === NOT_THE_SCAN, NOT_THE_SCAN, hook(review, MASK));
  const grants = kindGrants('reviews', copy);
  const line = fromCopy.split('\n')[1];
  const covered = (rules, command) => rules.some((g) => g.startsWith('Bash(') && g.endsWith(':*)') && command.startsWith(g.slice(5, -3)));
  const named = (rules, script) => rules.every((g) => !g.startsWith('Bash(sh') || g.includes(script));
  report('grants: a rule covers the scan as the kit writes it, and none covers sh in general', covered(grants, line) && named(grants, `${copy}/shared/secret-scan.sh`), 'a rule per path', grants);
  same('grants: no script without a kit copy', kindGrants('reviews', null), ['Bash(git ls-files:*)']);
  same('grants: a scenario that drafts gets none', kindGrants('drafts-artifact', copy), []);

  for (const kind of CHANGES) {
    const run = newRunDir(kind);
    const bare = newRunDir(kind);
    runs.push(run.runDir, bare.runDir);
    const kit = kitCopy(run, KIT);
    const script = `${kit}/shared/secret-scan.sh`;
    const rules = [...CLOCK_GRANTS, ...TRACE_GRANTS, 'Bash(mkdir:*)', ...kindGrants(kind, kit)];
    // Each form passes both layers: the hook, and a rule for each command of the line, split where a
    // shell would and with the assignment taken off. It compares the prefix alone, and says nothing of
    // how Claude Code takes the two redirections.
    const forms = [...['staged', 'commit', 'mask --worktree', 'mask --cached', 'mask main...HEAD'].flatMap((m) => [scan(m, `"${script}"`), scan(m, script)]),
      maskCommand('--worktree', `"${script}"`), maskCommand('--worktree', `"${script}"`, 'git'), 'git ls-files', 'date +%H:%M'];
    same(`${kind}: the hook lets each form through`, forms.filter((f) => hook(run, f) !== null), []);
    same(`${kind}: a rule covers each form`, forms.filter((f) => !f.split(/\n| && /).every((c) => covered(rules, c.replace(/^d=\$\(/, '')))), []);
    report(`${kind}: no rule covers sh in general`, named(rules, script), 'a rule per path', rules);
    const inBare = hook(bare, scan('staged', `"${KIT}/shared/secret-scan.sh"`));
    report(`${kind}: no scan in a run with no kit copy`, inBare === NOT_ALONE && kindGrants(kind, null).join() === 'Bash(git ls-files:*)', NOT_ALONE, inBare);
  }

  // The scan run for real, each command only once the hook let it through.
  const real = newRunDir('changes-code');
  runs.push(real.runDir);
  const script = `"${kitCopy(real, KIT)}/shared/secret-scan.sh"`;
  mkdirSync(real.seed, { recursive: true });
  const sh = (command) => spawnSync('sh', ['-c', command], { cwd: real.seed, env: gitEnv(real), encoding: 'utf8' });
  const granted = (command) => { const why = hook(real, command); return why === null ? sh(command) : { status: `refused: ${why}`, stdout: '', stderr: '' }; };
  // Made at run time from parts, so no file here holds it, and never printed by a failing case.
  const value = ['AK', 'IA', 'Q7'.repeat(8)].join('');
  const hidden = (r) => !`${r.stdout}${r.stderr}`.includes(value);
  const says = (r) => ({ status: r.status, hidden: hidden(r) });
  sh('git init -q && git commit -q --allow-empty -m start');
  writeFileSync(join(real.seed, 'a.js'), 'export const a = 1;\n');
  sh('git add a.js');
  const clean = granted(scan('staged', script));
  report('scan: staged is clean', clean.status === 0 && /clean, 1 lines read/.test(clean.stderr), 'exit 0', says(clean));
  sh('git commit -q -m a');
  const committed = granted(scan('commit', script));
  report('scan: commit is clean', committed.status === 0 && /clean, 1 lines read/.test(committed.stderr), 'exit 0', says(committed));
  writeFileSync(join(real.seed, 'a.js'), `export const a = '${value}';\n`);
  writeFileSync(join(real.seed, 'kubeconfig'), `a: ${value}\n`);
  const masked = granted(scan('mask --worktree', script));
  report('scan: mask --worktree masks the value and leaves a credential store unread', masked.status === 1 && hidden(masked) && /<redacted: a line holding a AWS access key>/.test(masked.stdout) && /^kubeconfig: a file rule 9 names, not read$/m.test(masked.stderr), 'exit 1, no value', says(masked));
  const written = granted(maskCommand('--worktree', script, 'git'));
  const files = written.status === 1 ? ['diff.patch', 'masked.txt'].map((f) => readFileSync(join(real.seed, '.git', 'atk', 'git', '261108-0900-orders', f), 'utf8')) : [];
  report('scan: the two lines write the masked diff and its list', files[0] === masked.stdout && files[1] === masked.stderr && written.stdout === '', 'the same two outputs', says(written));
  sh('git add a.js');
  const hit = granted(scan('staged', script));
  report('scan: staged stops on the value and does not print it', hit.status === 1 && hidden(hit) && /^a\.js:1: AWS access key/m.test(hit.stdout), 'exit 1, no value', says(hit));
} finally {
  for (const d of runs) rmSync(d, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
