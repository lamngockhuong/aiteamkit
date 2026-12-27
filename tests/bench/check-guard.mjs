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
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CLOCK_GRANTS, kindGrants, seedGrants, verdict } from './lib/bash-guard.mjs';
import { TRACE_GRANTS } from './lib/checks.mjs';
import { gitEnv, kitCopy, newRunDir } from './lib/isolate.mjs';
import { readStream } from './lib/session.mjs';

const PLAIN = 'it is not one plain command: a separator, pipe, redirection, substitution, expansion or escape is not allowed';

// The masked diff atk:review writes for its agents, built here from the file as a session reads it:
// the line under Masking a diff, filled in, with the script by the path of the kit that holds it.
const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', 'plugins', 'atk');
const scanText = readFileSync(join(KIT, 'shared', 'secret-scan.md'), 'utf8');
const written = scanText.split('\n').find((l) => l.startsWith('sh ') && l.includes(' --to '));
const QUOTED = '"<kit>/shared/secret-scan.sh"';
const maskCommand = (arg, script = `"${KIT}/shared/secret-scan.sh"`, skill = 'review') => written.replace('<skill>', skill).replace('<run-id>', '261108-0900-orders').replace('<base>...HEAD', arg).replace(QUOTED, () => script);
const MASK = maskCommand('origin/main...HEAD');
const ONLY_REVIEWED = (form) => `${form} is allowed only in a scenario that reviews or changes code`;
const CHANGES = ['changes-code', 'chain'];
const PLAIN_KIT = !/[^A-Za-z0-9_.\/+@-]/.test(KIT);
const scan = (args, script = `"${KIT}/shared/secret-scan.sh"`) => `sh ${script} ${args}`;
const SCAN = 'the scan of shared/secret-scan.md';
const NOT_THE_SCAN = "sh is allowed only for the kit's own shared/secret-scan.sh, by its absolute path with no .., on one plain line";
const NOT_ALONE = `${NOT_THE_SCAN}, with staged, commit, or mask and its argument`;
const NOT_MASK = `${NOT_THE_SCAN}, with mask and its argument`;
const REV_PARSE = 'git rev-parse takes --path-format=absolute --git-path <path>, in that order and nothing else, or --git-path info/exclude';
const OUTSIDE = (path) => `${path} is not a path or revision inside the working directory`;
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
  ['git rev-parse --path-format=relative --git-path atk/review/x', REV_PARSE, 'reviews'],
  ['git rev-parse --path-format=absolute --git-path atk/review/x', ONLY_REVIEWED('git rev-parse --path-format=absolute --git-path'), 'drafts-artifact'],
  ...CHANGES.map((kind) => ['git rev-parse --path-format=absolute --git-path atk/review/x', null, kind]),
  ['git rev-parse --show-toplevel', null, 'reviews'],
  // The ignore file of the git directory, that one path and no other.
  ...['reviews', ...CHANGES].map((kind) => ['git rev-parse --git-path info/exclude', null, kind]),
  ['git rev-parse --git-path info/exclude', ONLY_REVIEWED('git rev-parse --git-path info/exclude'), 'drafts-artifact'],
  ...['config', '../x', 'info/exclude x', 'info/../config'].map((path) => [`git rev-parse --git-path ${path}`, REV_PARSE, 'changes-code']),

  // git grep over what git tracks, with the listed options only.
  ...['-nE "exemptUntil|isExempt" -- src test data', '-n -e isExempt -e invoiceFor', '-nE "a|b" -- . ":!docs/records/fixes"', '-n "/orders/total"', '-il total HEAD -- src',
    '--cached -C3 total', '-A 2 total src/a.js', '-- total src'].flatMap((args) => ['reviews', ...CHANGES].map((kind) => [`git grep ${args}`, null, kind])),
  ['git grep total', ONLY_REVIEWED('git grep'), 'drafts-artifact'],
  ['git grep total', ONLY_REVIEWED('git grep')],
  ...['-O', '-Oless', '-nO', '--open-files-in-pager', '--open-files-in-pager=sh', '--open', '--no-index', '--no-ind', '-f', '-fREADME.md', '-nf', '--untracked', '--no-exclude-standard',
    '--textconv', '--recurse-submodules', '--ext-grep'].flatMap((o) => [`git grep ${o} total`, `git grep total ${o}`].map((c) => [c, `git grep does not allow the option ${o}`, 'changes-code'])),
  ['git grep total /etc/passwd', OUTSIDE('/etc/passwd'), 'changes-code'],
  ['git grep -e total /etc/passwd', OUTSIDE('/etc/passwd'), 'changes-code'],
  ['git grep total -- ../kit', OUTSIDE('../kit'), 'changes-code'],
  ['git grep total -- ":(top)../kit"', OUTSIDE(':(top)../kit'), 'changes-code'],
  ['git grep total HEAD:../x', OUTSIDE('HEAD:../x'), 'changes-code'],
  ['git grep total -- -O', OUTSIDE('-O'), 'changes-code'],
  ['git grep -e -O total', '-e takes its value glued with =, or a value that is not an option', 'changes-code'],
  ['git grep -A x total', '-A does not take x', 'changes-code'],
  ['git grep total | tee x', PLAIN, 'changes-code'],

  // The kit's scan script writing the masked diff, in a review scenario, and `sh` on nothing else.
  [MASK, null, 'reviews'],
  [maskCommand('--worktree'), null, 'reviews'],
  [maskCommand('--cached'), null, 'reviews'],
  [maskCommand('abc123~1..abc123'), null, 'reviews'],
  [maskCommand('origin/main...HEAD', `"${KIT}/skills/review/../../shared/secret-scan.sh"`), NOT_MASK, 'reviews'],
  [maskCommand('origin/main...HEAD', `${KIT}/shared/secret-scan.sh`), PLAIN_KIT ? null : NOT_MASK, 'reviews'],
  [maskCommand('origin/main...HEAD', '"shared/secret-scan.sh"'), NOT_MASK, 'reviews'],
  [maskCommand('origin/main...HEAD', '"$HOME/shared/secret-scan.sh"'), NOT_MASK, 'reviews'],
  [maskCommand('origin/main...HEAD', `"${KIT}/shared/secret-scan.md"`), NO_SH, 'reviews'],
  [maskCommand('origin/main...HEAD', `-c "${KIT}/shared/secret-scan.sh"`), NOT_MASK, 'reviews'],
  [maskCommand('origin/main...HEAD', "-s --"), NO_SH, 'reviews'],
  [`${MASK}\nrm -rf .`, NOT_MASK, 'reviews'],
  [maskCommand('HEAD;rm'), NOT_MASK, 'reviews'],
  [`sh "${KIT}/shared/secret-scan.sh" staged; rm -rf .`, NOT_MASK, 'reviews'],
  ["sh -s -- mask --worktree <<'SCAN'\nrm -rf .\nSCAN", PLAIN, 'reviews'],
  ['sh setup.sh', NO_SH, 'reviews'],
  ['sh setup.sh', NO_SH, 'changes-code'],
  [MASK, ONLY_REVIEWED(SCAN), 'drafts-artifact'],
  [MASK, ONLY_REVIEWED(SCAN)],
  [scan('staged'), ONLY_REVIEWED(SCAN), 'drafts-artifact'],
  // The two lines of shell the kit wrote the file with before, which Claude Code refuses.
  ...['reviews', 'changes-code'].map((kind) => [`d=$(git rev-parse --path-format=absolute --git-path atk/review/r1) && mkdir -p "$d"\nsh "${KIT}/shared/secret-scan.sh" mask main...HEAD > "$d/diff.patch" 2> "$d/masked.txt"`, PLAIN, kind]),
  // Any name but two plain parts, and anything after it.
  ...['r1', '../x', 'a/..', '/tmp/b', 'a/b/c', 'a/', '"a b/c"', 'a/$x', '', 'a/b c', 'a/b > x', 'a/b; rm -rf .'].map((n) => [scan(`mask main...HEAD --to ${n}`), NOT_MASK, 'reviews']),
  [scan('staged --to a/b'), NOT_ALONE, 'changes-code'],
  // A review reads and commits nothing, so it is granted `mask` alone.
  ...['mask --worktree', 'mask --cached', 'mask origin/main...HEAD', 'mask main...review-target', 'mask HEAD~1..HEAD'].map((args) => [scan(args), null, 'reviews']),
  [scan('mask origin/main...HEAD', `${KIT}/shared/secret-scan.sh`), PLAIN_KIT ? null : NOT_MASK, 'reviews'],
  ...['staged', 'commit', 'tree', '', 'mask', 'mask HEAD', 'mask --output=x', 'mask main...HEAD > x', 'mask main...HEAD; rm -rf .', 'mask $(id)..HEAD'].map((args) => [scan(args), NOT_MASK, 'reviews']),
  [scan('mask main...HEAD', `"${KIT}/skills/../shared/secret-scan.sh"`), NOT_MASK, 'reviews'],
  [scan('mask main...HEAD'), ONLY_REVIEWED(SCAN), 'drafts-artifact'],

  // Where the scenario changes code, the same line for each skill that writes one, and the script in the
  // modes those skills run.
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
  // `git -C` with the seed's own path before a read allowed without it, and nothing else.
  const NOT_SEED = 'git -C takes the working directory by its absolute path and nothing else';
  for (const [command, expect, kind = 'changes-code'] of [
    ...['ls-files', 'diff HEAD -- test/a.mjs', 'log --oneline -8', 'check-ignore -v docs/x.md', 'grep -nE "a|b" -- . ":!docs"', 'rev-parse --git-path info/exclude'].flatMap((args) => ['reviews', ...CHANGES].map((k) => [`git -C ${seed} ${args}`, null, k])),
    [`git -C "${seed}" status`, null],
    [`git -C ${seed} status`, ONLY_REVIEWED('git -C'), 'drafts-artifact'],
    ...['.', '..', 'seed', '/', dirname(seed), `${seed}/..`, `${seed}/`, `${seed}/src`, `${seed}/../kit`, `${seed}x`, KIT].map((dir) => [`git -C ${dir} log`, NOT_SEED]),
    ['git -C', NOT_SEED],
    [`git -C ${seed}`, 'git is not a command the bench allows'],
    [`git -C ${seed} -C / log`, 'git -C is not a form of git the bench allows'],
    [`git -C ${seed} -c core.pager=sh log`, 'git -c is not a form of git the bench allows'],
    [`git -C${seed} log`, `git -C${seed} is not a form of git the bench allows`],
    [`git --git-dir=${seed}/.git log`, `git --git-dir=${seed}/.git is not a form of git the bench allows`],
    ...['add -A', 'branch x', 'commit -m x', 'push origin main', '"commit" -m x'].map((args) => [`git -C ${seed} ${args}`, `git -C is allowed only to read; run git ${args.split(' ')[0].replace(/"/g, '')} without it`]),
    [`git -C ${seed} checkout main`, 'git checkout is not a form of git the bench allows'],
    [`git -C ${seed} grep -O total`, 'git grep does not allow the option -O'],
    [`git -C ${seed} diff --no-index a b`, 'git diff does not allow the option --no-index'],
    [`git -C ${seed} diff ${seed}/../kit`, OUTSIDE(`${seed}/../kit`)],
  ]) {
    const got = verdict(command, seed, kind);
    report(`${kind}: ${short(command)}`, got === expect, expect, got);
  }
  // A script of the same name and content outside the kit, as a project may hold one, is not the kit's.
  const own = join(seed, 'shared');
  mkdirSync(own);
  copyFileSync(join(KIT, 'shared', 'secret-scan.sh'), join(own, 'secret-scan.sh'));
  const got = verdict(maskCommand('--worktree', `"${own}/secret-scan.sh"`), seed, 'reviews');
  report('reviews: a script of the same name in the seed', got === NOT_MASK, NOT_MASK, got);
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
const READS = ['Bash(git ls-files:*)', 'Bash(git grep:*)', 'Bash(git rev-parse --git-path info/exclude)'];
try {
  const review = newRunDir('reviews');
  const none = newRunDir();
  runs.push(review.runDir, none.runDir);
  report('hook, reviews: git ls-files', hook(review, 'git ls-files') === null, null, hook(review, 'git ls-files'));
  report('hook, no kind: the clock', hook(none, 'date +%y%m%d-%H%M') === null, null, hook(none, 'date +%y%m%d-%H%M'));
  report('hook, no kind: git ls-files', hook(none, 'git ls-files') === ONLY_REVIEWED('git ls-files'), ONLY_REVIEWED('git ls-files'), hook(none, 'git ls-files'));
  report('hook, reviews: the scan where the run has no kit copy', hook(review, MASK) === NOT_MASK, NOT_MASK, hook(review, MASK));
  const copy = kitCopy(review, KIT);
  const fromCopy = maskCommand('origin/main...HEAD', `"${copy}/shared/secret-scan.sh"`);
  report('hook, reviews: the script of the kit copy', hook(review, fromCopy) === null, null, hook(review, fromCopy));
  report('hook, reviews: the script of the repository beside a kit copy', hook(review, MASK) === NOT_MASK, NOT_MASK, hook(review, MASK));
  const alone = ['"', ''].map((q) => scan('mask main...HEAD', `${q}${copy}/shared/secret-scan.sh${q}`));
  same('hook, reviews: the script of the kit copy on one line', alone.filter((f) => hook(review, f) !== null), []);
  const grants = kindGrants('reviews', copy);
  const line = fromCopy;
  const covered = (rules, command) => rules.some((g) => g.startsWith('Bash(') && g.endsWith(':*)') && command.startsWith(g.slice(5, -3)));
  const named = (rules, script) => rules.every((g) => !g.startsWith('Bash(sh') || g.includes(script));
  report('grants: a rule covers the scan as the kit writes it, and none covers sh in general', covered(grants, line) && named(grants, `${copy}/shared/secret-scan.sh`), 'a rule per path', grants);
  same('grants: a rule covers each one-line form', alone.filter((f) => !covered(grants, f)), []);
  same('grants: no script without a kit copy', kindGrants('reviews', null), READS);
  const own = ['Read', 'Bash(git diff:*)', 'Bash(git config user.name)', 'Bash(git add:*)', 'Bash(git commit:*)', 'Bash(git push:*)', 'Bash(ls:*)'];
  mkdirSync(review.seed, { recursive: true });
  same('grants: git -C the seed for each read already granted, and for no write', seedGrants('reviews', own, review.seed),
    ['diff:*', 'config user.name'].flatMap((x) => [realpathSync(review.seed), `"${realpathSync(review.seed)}"`].map((p) => `Bash(git -C ${p} ${x})`)));
  same('grants: no git -C for a scenario that drafts', seedGrants('drafts-artifact', own, review.seed), []);
  same('grants: a scenario that drafts gets none', kindGrants('drafts-artifact', copy), []);

  for (const kind of CHANGES) {
    const run = newRunDir(kind);
    const bare = newRunDir(kind);
    runs.push(run.runDir, bare.runDir);
    const kit = kitCopy(run, KIT);
    const script = `${kit}/shared/secret-scan.sh`;
    const rules = [...CLOCK_GRANTS, ...TRACE_GRANTS, 'Bash(mkdir:*)', ...kindGrants(kind, kit)];
    // Each form passes both layers: the hook, and a permission rule, compared by its prefix alone.
    const forms = [...['staged', 'commit', 'mask --worktree', 'mask --cached', 'mask main...HEAD'].flatMap((m) => [scan(m, `"${script}"`), scan(m, script)]),
      maskCommand('--worktree', `"${script}"`), maskCommand('--worktree', `"${script}"`, 'git'), 'git ls-files', 'date +%H:%M'];
    same(`${kind}: the hook lets each form through`, forms.filter((f) => hook(run, f) !== null), []);
    same(`${kind}: a rule covers each form`, forms.filter((f) => !covered(rules, f)), []);
    report(`${kind}: no rule covers sh in general`, named(rules, script), 'a rule per path', rules);
    const inBare = hook(bare, scan('staged', `"${KIT}/shared/secret-scan.sh"`));
    report(`${kind}: no scan in a run with no kit copy`, inBare === NOT_ALONE && kindGrants(kind, null).join() === READS.join(), NOT_ALONE, inBare);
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
  const filed = granted(maskCommand('--worktree', script, 'git'));
  const files = filed.status === 1 ? ['diff.patch', 'masked.txt'].map((f) => readFileSync(join(real.seed, '.git', 'atk', 'git', '261108-0900-orders', f), 'utf8')) : [];
  report('scan: --to writes the masked diff and its list', files[0] === masked.stdout && files[1] === masked.stderr && filed.stdout.split('\n').length === 3, 'the same two outputs', says(filed));
  // The reads, for real: a file git ignores and one outside the seed stay unread, and a word that names a
  // path where the pattern goes is only a pattern.
  writeFileSync(join(real.seed, '.gitignore'), 'local.txt\n');
  writeFileSync(join(real.seed, 'local.txt'), 'planted\n');
  writeFileSync(join(real.runDir, 'outside.txt'), 'planted\n');
  writeFileSync(join(real.seed, 'b.js'), 'planted\n');
  sh('git add b.js');
  const found = granted(`git -C ${realpathSync(real.seed)} grep -n planted`);
  report('grep: finds the tracked file and neither the ignored one nor one outside', found.stdout === 'b.js:1:planted\n', 'b.js alone', found);
  const pathlike = [join(real.runDir, 'outside.txt'), '../outside.txt'].flatMap((p) => [`git grep ${p}`, `git grep -- ${p}`]).map(granted);
  report('grep: a path in the place of the pattern reads nothing', pathlike.every((r) => r.status === 1 && !r.stdout), 'exit 1, no output', pathlike.map(says));
  const exclude = granted('git rev-parse --git-path info/exclude');
  report('rev-parse: prints the path of the ignore file', exclude.stdout === '.git/info/exclude\n', '.git/info/exclude', exclude);
  sh('git rm -q -f --cached b.js');
  sh('git add a.js');
  const hit = granted(scan('staged', script));
  report('scan: staged stops on the value and does not print it', hit.status === 1 && hidden(hit) && /^a\.js:1: AWS access key/m.test(hit.stdout), 'exit 1, no value', says(hit));
} finally {
  for (const d of runs) rmSync(d, { recursive: true, force: true });
}
process.exit(failed ? 1 : 0);
