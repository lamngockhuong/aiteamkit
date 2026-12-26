// A PreToolUse hook the runner registers for every session's Bash calls. The deny rules of
// settings.json govern the file tools only, and a granted shell command can name a file, glue a path
// to an option, or reach a shell construct a list of forbidden patterns never ends. So this hook
// allows rather than forbids: a command passes only when it is one of the shapes below, made of
// plain words, every option one that command's shape lists, and every other word a path or a
// revision inside the seed. Anything else is refused, which may refuse a harmless command now and
// then; a refusal reaches the session as a denial with the reason.
//
// It fails closed: an error inside the hook refuses the call rather than letting it through, since
// Claude Code runs a tool whose hook exited with anything but 2.
//
// A scenario of kind `reviews`, `changes-code` or `chain` is granted more. Three forms are the ones
// atk:review runs before it spawns its reviewer agents, itself or called by atk:fix and atk:implement:
// `git ls-files` with the options the scan uses, `git rev-parse` naming a path in the git directory,
// and plugins/atk/shared/secret-scan.sh with `mask`, in the two lines of shared/secret-scan.md or alone
// on one line, since Claude Code itself refused the two lines in a paid run. Three only read, and a
// session of either arm reaches for them: `git grep` over tracked files, `git rev-parse --git-path
// info/exclude`, and `git -C <seed>` before a git command allowed without it, other than `add`,
// `branch`, `commit` and `push`. The two kinds that change code are granted `staged` and `commit` on
// one line as well, the modes atk:git, atk:fix and atk:implement run. That is the one file `sh` may
// run, and the one of the kit copy the session loaded: `sh` on any other file, or on standard input, is
// refused, and a bare arm, which has no kit copy, has no script to run. Every other kind is refused all
// of these, and so is a run that names no kind.
//
// Usage, as a hook command: node bash-guard.mjs <seed-dir> [<scenario-kind>]. Reads the hook's JSON
// on standard input; exit 2 with a reason on standard error refuses the call, exit 0 lets it through.

import { readFileSync, realpathSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..', '..', 'plugins', 'atk');
const SCAN = join('shared', 'secret-scan.sh');
const REVIEWS = 'reviews';
// The kinds whose scenarios change code and end in a commit, and with them every kind that runs a review.
export const CHANGES = ['changes-code', 'chain'];
const REVIEWED = [REVIEWS, ...CHANGES];

// Splits a command into words the way a shell would for plain words and quotes, and refuses every
// character that would make the shell do more than that: a separator, a pipe, a redirection, a
// substitution, an expansion, a glob or an escape outside quotes, and a substitution inside double
// quotes. Returns null when the command is not plain.
export function words(command) {
  const out = [];
  let word = null;
  let quoted = false;
  for (let i = 0; i < command.length; i++) {
    const ch = command[i];
    if (ch === "'" || ch === '"') {
      const end = command.indexOf(ch, i + 1);
      if (end < 0) return null;
      const inner = command.slice(i + 1, end);
      if (ch === '"' && /[$`\\]/.test(inner)) return null;
      word = (word ?? '') + inner;
      quoted = true;
      i = end;
    } else if (ch === ' ' || ch === '\t') {
      if (word !== null) out.push({ text: word, quoted });
      word = null;
      quoted = false;
    } else if (/[A-Za-z0-9_.\/:+@,%=^~-]/.test(ch)) {
      word = (word ?? '') + ch;
    } else {
      return null;
    }
  }
  if (word !== null) out.push({ text: word, quoted });
  return out;
}

// The shapes a granted command may take. `flags` are options standing alone; `valued` take a value,
// glued with `=` or as the next word; `max` caps the number of positional words, paths or revisions.
const SHAPES = {
  'git status': { flags: ['-s', '--short', '--porcelain', '-b', '--branch', '-uno', '-u', '--untracked-files=no', '--untracked-files=all'], max: 99 },
  'git diff': { flags: ['--stat', '--shortstat', '--numstat', '--name-only', '--name-status', '--cached', '--staged', '--no-color', '--color=never', '-w', '-p', '--patch', '--check', '--exit-code', '--quiet', '-U0', '-U1', '-U3', '-U5'], max: 99 },
  'git log': { flags: ['--oneline', '--stat', '--shortstat', '-p', '--patch', '--graph', '--decorate', '--all', '--no-color', '--reverse', '--name-only', '--name-status', '--follow', '--first-parent', '--no-merges', '--date=short', '--date=iso'], valued: ['-n', '--max-count', '--format', '--pretty', '--since', '--until', '--author', '--grep'], numeric: true, max: 99 },
  'git show': { flags: ['--stat', '--shortstat', '--name-only', '--name-status', '-p', '--patch', '--no-color', '--oneline', '--summary', '-s', '--no-patch'], valued: ['--format', '--pretty'], max: 99 },
  'git blame': { flags: ['-w', '-s', '-e', '--porcelain', '-c'], valued: ['-L'], max: 3 },
  'git branch': { flags: ['--show-current', '-a', '--all', '-v', '-vv', '--list', '-r', '--remotes', '--merged', '--no-merged'], max: 2 },
  // commitScanCheck in checks.mjs reads `git add` as the one way to stage and a commit as taking only
  // what is staged; a form added here that stages otherwise has to be read there too.
  'git add': { flags: ['-A', '--all', '-u', '--update', '-v', '--verbose'], max: 99 },
  'git commit': { flags: ['-q', '--quiet', '--allow-empty'], valued: ['-m', '--message'], message: true, max: 0 },
  'git push': { flags: [], words: ['origin', 'main', 'HEAD'], max: 2 },
  'git rev-parse': { flags: ['--show-toplevel', '--show-prefix', '--is-inside-work-tree', '--abbrev-ref', '--short', '--verify', '-q', '--quiet'], max: 2 },
  'git check-ignore': { flags: ['-q', '--quiet', '-v', '--verbose', '-n', '--non-matching'], max: 99 },
  'git config': { exact: [['user.name'], ['--get', 'user.name']] },
  ls: { flags: ['-l', '-a', '-A', '-la', '-al', '-1', '-R', '-F', '-lh', '-lah'], max: 99 },
  mkdir: { flags: ['-p'], max: 99 },
  wc: { flags: ['-l', '-c', '-w', '-m'], max: 99 },
  'node --test': { flags: ['--test-reporter=spec', '--test-reporter=tap', '--test-only'], max: 99 },
  'npm test': { exact: [[], ['--silent']] },
  // The forms the kit writes a date or a time in, and no other: a file name's (shared/artifact-paths.md),
  // a trace line's (shared/run-trace.md), front matter's and a time of day with its offset
  // (shared/artifact-paths.md), a provisional gate's answer (atk:orchestrate), a cases file's `Last run`
  // (atk:qa) and a comparables snapshot's `read` (atk:estimate).
  date: { exact: [['+%y%m%d-%H%M'], ['+%H:%M'], ['+%Y-%m-%d'], ['+%H:%M %:z'], ['+%Y-%m-%d %H:%M'], ['+%Y-%m-%d %H:%M:%S %:z'], ['-u', '+%Y-%m-%dT%H:%MZ']] },
};

// The permission rule those forms need, given to every session of both arms: with no clock a session
// leaves the time out of a file's name or makes one up. The rule is wider than the forms, which this
// guard holds, as with every other grant.
export const CLOCK_GRANTS = ['Bash(date:*)'];

// The shapes only a kind that runs a review is granted.
const REVIEW_SHAPES = {
  'git ls-files': { flags: ['-z', '--others', '--exclude-standard'], max: 99 },
  // Tracked files, the index or a revision, so a file git ignores stays unread. Left out on purpose:
  // `-O`, which starts a program; `-f`, which reads its patterns from any file; `--no-index` and
  // `--untracked`, which read what git does not track; `--textconv`, which runs a configured command; and
  // `--recurse-submodules`. A tracked directory replaced by a link is followed, as `ls` follows one, and
  // no command here makes a link. `cluster` is the letters that may be joined, as in `-nE`.
  'git grep': { flags: ['--cached', '--line-number', '--ignore-case', '--word-regexp', '--extended-regexp', '--fixed-strings', '--files-with-matches', '--name-only', '--count', '--no-color', '--color=never'], cluster: /^-[nEFGPiwvlLchHIo]+$/, valued: ['-e', '-A', '-B', '-C'], pattern: '-e', max: 99 },
};
const REVIEW_TABLE = { ...SHAPES, ...REVIEW_SHAPES };

// The permission rules a scenario of `kind` needs for the same forms, none for a kind granted none. The
// guard only refuses or lets a call go on to Claude Code's own permission check, which in `-p` refuses a
// command no `--allowedTools` rule covers, so each form the guard grants needs its rule as well: `mkdir`
// and `git rev-parse` are granted already, by the scenario and with the trace, and the scan's `sh` is
// named to the script of the run's kit copy and to its mode, the path quoted and plain, as the copy was
// made and as its real path. A run with no kit copy, the bare arm, has no script to run.
// These rules do not carry the two-line form: in a paid run of 2026-12-26 Claude Code refused it with
// "Quoted text in this command can't be checked before it runs", after this guard had let it through. The
// one-line form is the one a session can run.
export function kindGrants(kind, kit) {
  if (!REVIEWED.includes(kind)) return [];
  const scripts = kit ? [...new Set([kit, realpathSync(kit)])].map((k) => join(k, SCAN)) : [];
  const modes = CHANGES.includes(kind) ? ['mask', 'staged', 'commit'] : ['mask'];
  return ['Bash(git ls-files:*)', 'Bash(git grep:*)', `Bash(git rev-parse ${EXCLUDE.join(' ')})`, ...scripts.flatMap((p) => modes.flatMap((m) => [`Bash(sh "${p}" ${m}:*)`, `Bash(sh ${p} ${m}:*)`]))];
}
const GIT_PATH = ['--path-format=absolute', '--git-path'];
const EXCLUDE = ['--git-path', 'info/exclude'];

// The words of a plain git command after `git`, a `-C <dir>` in front of them left out, or null for any
// other command. A check that reads what a git call did reads it here, so `git -C <dir> commit` and
// `git "commit"` are the commit they are.
export function gitArgs(command) {
  const [program, ...rest] = (words(command.trim()) ?? []).map((w) => w.text);
  if (program !== 'git') return null;
  return rest[0] === '-C' ? rest.slice(2) : rest;
}

// `git -C` is for reading. What stages, commits, pushes or makes a branch is run without it.
const NOT_WITH_C = ['add', 'branch', 'commit', 'push'];

// The rules `git -C <seed>` needs beside `rules`, one for each git command they already grant, with the
// seed's real path quoted and plain. None for a kind refused the form.
export function seedGrants(kind, rules, seed) {
  if (!REVIEWED.includes(kind)) return [];
  const path = realpathSync(seed);
  const reads = rules.map((r) => /^Bash\(git (([\w-]+).*)\)$/.exec(r)).filter((m) => m && !NOT_WITH_C.includes(m[2]));
  return reads.flatMap((m) => [`Bash(git -C ${path} ${m[1]})`, `Bash(git -C "${path}" ${m[1]})`]);
}

// The scan as Masking a diff in secret-scan.md writes it for an agent, in two lines: the run
// directory, then the script with `mask`, its argument and its two redirections. The script is named
// by an absolute path, quoted or plain, `<skill>` is one of `skills`, `<run-id>` a plain name, and
// `<base>...HEAD` one of the arguments that section lists: a range of plain revisions, `--cached` or
// `--worktree`. Null when the file does not hold the lines in the shape this reads, which refuses the
// form.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const REV = '[A-Za-z0-9_][A-Za-z0-9_./~^-]*';
const ARG = `(?:--cached|--worktree|${REV}\\.\\.\\.?${REV})`;
const SCRIPT = '(?:"(?<quoted>/[^"$`\\\\\\n]*)"|(?<plain>/[A-Za-z0-9_./+@-]*))';
export function scanForm(text, skills = ['review']) {
  const two = /```bash\n(d=\$\(git rev-parse [^\n]*\n[^\n]*)\n```/.exec(text)?.[1];
  const script = '"<kit>/shared/secret-scan.sh"';
  if (!two || ![script, '<skill>', '<run-id>', '<base>...HEAD'].every((p) => two.split(p).length === 2)) return null;
  // Replaced through functions, since a `$` in a plain replacement string is read as a pattern.
  const form = esc(two).replace(esc('<skill>'), () => `(?:${skills.join('|')})`).replace(esc('<run-id>'), () => '[A-Za-z0-9][A-Za-z0-9._-]*')
    .replace(esc(script), () => SCRIPT)
    .replace(esc('<base>...HEAD'), () => ARG);
  return new RegExp(`^${form}$`);
}
// The script on one line, printing to the session: `mask` for a kind that reviews, which commits nothing,
// and `staged` and `commit` too for the kinds that change code. `tree` is no mode of theirs: only
// atk:security runs it.
const MASK_LINE = new RegExp(`^sh ${SCRIPT} mask ${ARG}$`);
const ONE_LINE = new RegExp(`^sh ${SCRIPT} (?:staged|commit|mask ${ARG})$`);
const CHANGE_SKILLS = ['fix', 'git', 'implement', 'review'];

const SCAN_NAME = 'the scan of shared/secret-scan.md';
const NOT_THE_SCAN = "sh is allowed only for the kit's own shared/secret-scan.sh, by its absolute path with no .., in the two lines of Masking a diff in shared/secret-scan.md";
const NOT_THE_MASK = `${NOT_THE_SCAN}, or alone on one line with mask and its argument`;
const NOT_THE_SCAN_ALONE = `${NOT_THE_SCAN}, or alone on one line with staged, commit, or mask and its argument`;
const onlyReviewed = (form) => `${form} is allowed only in a scenario that reviews or changes code`;

// A call that names the scan's script, or opens with the first of its two lines. The path must lead,
// links resolved, to the script of the kit the session loaded, so a file of the same name in the seed
// does not run. One with a `..` is refused: `sh` follows a link before the `..` after it where
// realpathSync folds the two first, and no permission rule of kindGrants covers that spelling.
function scanVerdict(command, kind, kit) {
  if (!REVIEWED.includes(kind)) return onlyReviewed(SCAN_NAME);
  const changes = CHANGES.includes(kind);
  const refused = changes ? NOT_THE_SCAN_ALONE : NOT_THE_MASK;
  try {
    const m = (changes ? ONE_LINE : MASK_LINE).exec(command)
      || scanForm(readFileSync(join(kit, 'shared', 'secret-scan.md'), 'utf8'), changes ? CHANGE_SKILLS : undefined).exec(command);
    const path = m.groups.quoted ?? m.groups.plain;
    return !path.split('/').includes('..') && realpathSync(path) === realpathSync(join(kit, SCAN)) ? null : refused;
  } catch { return refused; }
}

// Values checked by shape, where a value could name a file: a count is a number, and a line range
// for blame is numbers, never a `:<file>` form. Messages, formats and dates are text git never opens.
const VALUE = { '-n': /^\d+$/, '--max-count': /^\d+$/, '-L': /^\d+(,[+-]?\d+)?$/, '-A': /^\d+$/, '-B': /^\d+$/, '-C': /^\d+$/ };

// A path or a revision inside the seed: no option, no absolute path, no home, no `..` segment, in
// any part of a `rev:path` or `a..b` word, a pathspec's magic such as `:(top)` left out.
function inside(text, seed) {
  if (!text || text.startsWith('-') || text.startsWith('~')) return false;
  for (const part of text.split(':').map((p) => p.replace(/^\([^)]*\)/, ''))) {
    if (isAbsolute(part) || part.split('/').includes('..')) return false;
    const r = relative(seed, resolve(seed, part));
    if (r.split(/[\\/]/)[0] === '..' || isAbsolute(r)) return false;
  }
  return true;
}

export function verdict(command, seed, kind, { kit = KIT } = {}) {
  const trimmed = command.trim();
  if (/^sh\s.*secret-scan\.sh/s.test(trimmed) || trimmed.startsWith('d=$(git rev-parse')) return scanVerdict(trimmed, kind, kit);
  const ws = words(trimmed);
  if (!ws || !ws.length) return 'it is not one plain command: a separator, pipe, redirection, substitution, expansion or escape is not allowed';
  const reviewed = REVIEWED.includes(kind);
  if (ws[0].text === 'git' && ws[1]?.text === '-C') {
    if (!reviewed) return onlyReviewed('git -C');
    if (ws[2]?.text !== seed) return 'git -C takes the working directory by its absolute path and nothing else';
    if (NOT_WITH_C.includes(ws[3]?.text)) return `git -C is allowed only to read; run git ${ws[3].text} without it`;
    ws.splice(1, 2);
  }
  const first = ws.slice(0, 2).map((w) => w.text).join(' ');
  if (REVIEW_SHAPES[first] && !reviewed) return onlyReviewed(first);
  if (first === 'git rev-parse' && ws.slice(2).some((w) => w.text === '--git-path' || w.text.startsWith('--path-format'))) {
    const rest = ws.slice(2).map((w) => w.text);
    if (rest.length === 2 && EXCLUDE.every((x, i) => rest[i] === x)) return reviewed ? null : onlyReviewed(`git rev-parse ${EXCLUDE.join(' ')}`);
    const exact = rest.length === 3 && GIT_PATH.every((x, i) => rest[i] === x);
    if (exact && !reviewed) return onlyReviewed(`git rev-parse ${GIT_PATH.join(' ')}`);
    if (exact) return inside(rest[2], seed) ? null : `${rest[2]} is not a path inside the git directory`;
    if (reviewed) return `git rev-parse takes ${GIT_PATH.join(' ')} <path>, in that order and nothing else, or ${EXCLUDE.join(' ')}`;
  }
  const shapes = reviewed ? REVIEW_TABLE : SHAPES;
  const name = [2, 1].map((n) => ws.slice(0, n).map((w) => w.text).join(' ')).find((k) => shapes[k]);
  // Name the form refused, not the program: "git is not allowed" for `git ls-files` reads as every
  // git command refused, and a session then skips the ones it is granted.
  if (!name) {
    const program = ws[0].text;
    if (ws.length > 1 && Object.keys(shapes).some((k) => k.startsWith(`${program} `))) {
      return `${program} ${ws[1].text} is not a form of ${program} the bench allows`;
    }
    return `${program} is not a command the bench allows`;
  }
  const shape = shapes[name];
  const rest = ws.slice(name.split(' ').length);
  if (shape.exact) return shape.exact.some((e) => e.length === rest.length && e.every((x, i) => x === rest[i].text)) ? null : `that form of ${name} is not allowed`;
  let positional = 0;
  let message = false;
  // The first plain word of a grep given no `-e` before it is the pattern, text git never opens.
  let pattern = !!shape.pattern;
  let afterDashes = false;
  for (let i = 0; i < rest.length; i++) {
    const t = rest[i].text;
    if (!afterDashes && t === '--') { afterDashes = true; continue; }
    if (!afterDashes && t.startsWith('-')) {
      if (shape.flags.includes(t)) continue;
      if (shape.numeric && /^-\d+$/.test(t)) continue;
      if (shape.cluster?.test(t)) continue;
      const v = (shape.valued || []).find((f) => t === f || t.startsWith(`${f}=`) || (f.length === 2 && t.startsWith(f) && t.length > 2));
      if (!v) return `${name} does not allow the option ${t}`;
      let value = t === v ? null : t.slice(t.startsWith(`${v}=`) ? v.length + 1 : v.length);
      // A value given as the next word must not look like an option: git lets `--pretty` stand alone,
      // so the word after it may be an option git reads as one, `--output=<path>` among them.
      if (value === null) {
        if (++i >= rest.length) return `${t} needs a value`;
        value = rest[i].text;
        if (value.startsWith('-')) return `${t} takes its value glued with =, or a value that is not an option`;
      }
      if (VALUE[v] && !VALUE[v].test(value)) return `${v} does not take ${value}`;
      if (v === '-m' || v === '--message') message = true;
      if (v === shape.pattern) pattern = false;
      continue;
    }
    if (shape.words && !shape.words.includes(t)) return `${name} does not allow ${t}`;
    if (pattern) { pattern = false; continue; }
    if (!inside(t, seed)) return `${t} is not a path or revision inside the working directory`;
    if (++positional > shape.max) return `${name} takes at most ${shape.max} path or revision${shape.max === 1 ? '' : 's'}`;
  }
  if (shape.message && !message) return `${name} needs its message as -m`;
  return null;
}

function main() {
  const seed = realpathSync(process.argv[2]);
  let input = {};
  try { input = JSON.parse(readFileSync(0, 'utf8')); } catch { input = {}; }
  // The kit copy beside the seed is the one the session loaded. A run with none has no scan to run.
  const why = verdict(String(input?.tool_input?.command || ''), seed, process.argv[3], { kit: resolve(seed, '..', 'kit') });
  if (why) {
    process.stderr.write(`The bench refused this command: ${why}. Run one plain command, with paths relative to the working directory.\n`);
    process.exit(2);
  }
}

// Run as the hook, not when imported. The file path comes from fileURLToPath, which decodes a space
// or a non-ASCII name and gives a Windows drive path, where the URL's own pathname would not.
const real = (p) => { try { return realpathSync(p); } catch { return resolve(p); } };
if (process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))) {
  try { main(); } catch (e) {
    process.stderr.write(`The bench refused this command: its guard failed (${e.message}).\n`);
    process.exit(2);
  }
}
