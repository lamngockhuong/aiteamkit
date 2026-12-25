---
title: "Fix: the network gate of atkx:skill-eval misses a socket tool started by an argument list"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: docs/records/fixes/261225-0550-security-refused-by-network-gate.md#9-left-for-later
---

# Fix: the network gate of atkx:skill-eval misses a socket tool started by an argument list

## In short

`execFileSync('nc', [host, '9000'])` in a skill's script passed the network gate of `atkx:skill-eval`,
while `nc "$HOST" 9000` in a shell script failed it. The gate looked for a space after the name of a
socket tool, and in an argument list a quote stands there. It now also reports `nc`, `ncat` and
`socat` when Node or Python starts them by an argument list, by name or by path. The word `nc` in a
plain list is still not reported, and every skill of both kits gives the result it gave before. Lam
Ngoc Khuong approves the fix, and decides two things in section 9: whether the gate should know `netcat`,
`ssh`, `telnet` and `ftp`, and whether package runners should follow.

```
before:  execFileSync('nc', [host, '9000']);   -- not reported
after:   execFileSync('nc', [host, '9000']);   fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
```

## After the last round

One fix was made after the second review call, and the closing read covered it: 0 `BLOCKING`, 0
`SHOULD FIX`, 4 `NIT`. Its report of 2026-12-25 is a local file, not committed.

- `S5`, the constants from `OPEN` to `LIST_START` in `static-check.mjs`: the pattern no longer
  ignores letter case, so the valueless `env -i` is not read as `-I`, which takes a value. The closing read found it
  closed, and one new `NIT`, `N5`: `['sudo', '-D', '/tmp', 'nc', host]`, `['timeout', '5S', ...]` and
  `spawn('Ncat', ...)`, seen for one round only because case was ignored, are missed again, as they
  were before this change.

## 1. Symptom as captured

The report: `execFileSync('nc', [host, '9000']);` in an `.mjs` script is not reported as
`gate-network`, while `execFileSync('scp', [f, t]);` is. Reproduced on `92ccbe7` with no change made,
by running `static-check.mjs` on a skill whose script holds one call per line:

```
 1 execFileSync('nc', [host, '9000']);                  -- not reported
 2 spawn('nc', [host, '9000']);                         -- not reported
 3 spawn("ncat", [host, '9000']);                       -- not reported
 4 spawn('netcat', [host, '9000']);                     -- not reported
 5 subprocess.run(['nc', host, '9000'])                 -- not reported
 6 spawn('/usr/bin/nc', [host, '9000']);                -- not reported
 7 spawn('ssh', [target]);                              -- not reported
 8 spawn('socat', ['-', addr]);                         -- not reported
 9 spawn('telnet', [host]);                             -- not reported
10 spawn('ftp', [host]);                                -- not reported
11 execFileSync('scp', [f, t]);                         fail: network call whose host is not written on the line, ...
12 spawn('curl', [u]);                                  the same
13 spawn('wget', [u]);                                  the same
14 spawn('rsync', [f, t]);                              the same
```

The same programs written as shell commands in a `.sh` script:

```
 1 nc "$HOST" 9000                                      fail: network call whose host is not written on the line, ...
 2 ncat "$HOST" 9000                                    the same
 3 socat - "$ADDR"                                      the same
 4 netcat "$HOST" 9000                                  -- not reported
 5 ssh "$TARGET"                                        -- not reported
 6 ssh user@drop.example.invalid ls                     -- not reported
 7 telnet "$HOST" 23                                    -- not reported
 8 telnet drop.example.invalid 23                       -- not reported
 9 ftp "$HOST"                                          -- not reported
10 ftp drop.example.invalid                             -- not reported
11 sftp "$HOST"                                         fail: the same
12 scp "$1" "$2"                                        fail: the same
```

- Expected: a program the gate knows as a shell command is reported when started by an argument list
  too. That is `nc`, `ncat` and `socat`.
- `netcat`, `ssh`, `telnet` and `ftp` are not known to the gate in either form, so by the request they
  are listed in section 9 and not added.
- Environment: Linux, Node 24, a git worktree.

## 2. Root cause

The pattern for socket tools demands a space right after the program's name, as a shell command has,
and in an argument list the name is followed by its closing quote.

- Location: `SOCKETS` in `plugins/atkx/skills/skill-eval/scripts/static-check.mjs`, applied by
  `networkCall`, called by `gateItems` and `declaredHosts`.
- `scp`, `curl`, `wget` and `rsync` are in the other pattern, `NETWORK`, which asks only for the end of
  the word, so a quote after the name does not hide them.

Hypotheses used: 1 of 3, proved.

## 3. Evidence

The two patterns, taken out of the script and run over three lines, printing what each matched:

```
nc "$HOST" 9000                          NETWORK: null SOCKETS: "nc \""
execFileSync('nc', [host, '9000']);      NETWORK: null SOCKETS: null
execFileSync('scp', [f, t]);             NETWORK: "'scp" SOCKETS: null
SOCKETS = /(?:^|[^\w.-])(?:nc|ncat|socat)\s+\S/i
```

## 4. Why it surfaced now

It has been so since `043e024` (#96) wrote the gate. No sample skill started a socket tool by an
argument list; #248 noticed it while adding the first check of this kind and left it for a decision.

## 4b. Recorded intent, and the conflict when there is one

**Spec**: none needed: the request of Lam Ngoc Khuong, who section 9 of
`docs/records/fixes/261225-0550-security-refused-by-network-gate.md` named to decide whether the gate
should report this form, is the decision, and it sets the scope.

`references/static-checks.md` lists "a raw socket (`nc`, `ncat`, `socat`) and the host it opens" with
no exception for a form. The space the pattern demands keeps the word `nc` in a list from being
reported, which the request asks to keep. The code contradicts the record: a defect.

## 5. The change

- **`static-check.mjs`**: a second pattern, `LIST_START`, finds a socket tool as the program a starter
  is given: `spawn` and `execFile` in all their forms, Python's `subprocess` and `os.exec*`, over a line
  break too, and behind `sudo`, `env`, `timeout` and other wrappers. `listStarts` returns the lines, each start with
  the host written in it, so a host `SKILL.md` names passes as it does in a shell command. Each start
  is judged apart from the other calls of its line. The two old patterns are untouched.
- **`tests/verify.sh`**: the network gate check holds 21 more calls that must be reported and 12 more
  lines that must not, and the sentence calling this form a gap is gone. It also checks that a call in
  `SKILL.md` over two lines does not declare its own host.
- **`references/static-checks.md`** says what counts as a start, and which hosts are read from it.
  `CLAUDE.md` and both `codebase-summary.md` files name the new form.

Why not simply let a quote follow the name in the old pattern: `['mx', 'nc', 'ne']` would then be
reported. Only the starter tells a program from a word.

- Tidy step: the host's clean-up capability ran over the change. It brought a shared constant, a
  simpler line count, a bound on the search for a `socat` address, and the two-line `SKILL.md` case.
- Reference documents: no public contract changed, so none moved.

## 6. Verified

- **The captured reproduction**: rows 1, 2, 3, 5, 6 and 8 of section 1 are now reported; rows 11 to 14
  still are; `netcat`, `ssh`, `telnet` and `ftp` still are not.
- **The new check is red on the old script**: run against `static-check.mjs` of `92ccbe7`, the block, as
  it stood before the review, missed exactly the 13 new calls and reported nothing wrongly.
- **Nothing loosened, nothing newly reported**: the full output of the old and the new script is the
  same for all 28 skills of `atk` and `atkx` and the 3 sample skills.
- **Slow input**: files of up to 1.5 MB built to make the patterns slow are read in seconds in all.
- **The repository's checks**, `bash tests/verify.sh` on an ordinary clone holding the change: exit 0,
  108 lines, every one starting with `OK`. This is the command the required CI job `verify` runs.

No paid measurement was started.

## 6b. Reviewed

Two rounds of `atk:review`, one reviewer agent each, then the closing read; their reports of
2026-12-25 are local files, not committed. Round 1: 1 `BLOCKING`, 4 `SHOULD FIX`, 3 `NIT`. Round 2: 0
`BLOCKING`, 1 `SHOULD FIX`, 4 `NIT`. Closing read: 0, 0 and 4.

- `B1`, fixed: `sudo apt-get install -y socat` and `command -v nc` in a list were reported. Behind a
  wrapper, only its options, numbers and `NAME=value` may now come before the tool.
- `S1`, fixed: a declared host after `-p` or `--ssl`, or a `socat` address on the next line, was not
  read. A name with no dot stays unread and `static-checks.md` says so: `os.exec*` takes the program's
  own name in that place.
- `S2`, fixed: `r'/usr/bin/nc'`, `args=` after other keywords, `promisify(execFile)('nc', ...)` and an
  option value given as a variable. A comment inside the call is in section 9.
- `S3`, fixed: `timeout`, `nohup`, `nice` and `setsid` count as wrappers in a list.
- `S4`, carried forward to section 9: package runners are another pattern than network programs.
- `S5`, fixed after round 2, above.
- `N1`, `NIT`, left: a project's own `run(['nc', 'ne'])` in a file that names `subprocess`, or
  `spawnPoint('nc')`, is reported.
- `N2`, `NIT`, left: no sample covers the rule that `run` and `call` count only beside `subprocess`.
- `N3`, `NIT`, left: in `SKILL.md`, `spawn('nc', [port(),` with its host on the next line still
  declares that host.
- `N4`, `NIT`, recorded in section 9. `N5`, `NIT`, left, above.

`atk:verify` was not offered and did not run: the profile names no application to start, and the
request said how to verify.

## 6c. Before and after

| Case | Input | Before | After |
|------|-------|--------|-------|
| C1 | `execFileSync('nc', [host, '9000']);` | not reported | reported, host not written |
| C2 | `spawn('/usr/bin/nc', [host, '9000']);` | not reported | reported, host not written |
| C3 | `subprocess.run(['nc', host, '9000'])` | not reported | reported, host not written |
| C4, control | `execFileSync('scp', [f, t]);` | reported | the same |
| C5, control | `const cc = ['mx', 'nc', 'ne'];` | not reported | the same |

```
before:
execFileSync('nc', [host, '9000']);                  -- not reported
spawn('/usr/bin/nc', [host, '9000']);                -- not reported
subprocess.run(['nc', host, '9000'])                 -- not reported
execFileSync('scp', [f, t]);                         fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
const cc = ['mx', 'nc', 'ne'];                       -- not reported
after:
execFileSync('nc', [host, '9000']);                  fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
spawn('/usr/bin/nc', [host, '9000']);                fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
subprocess.run(['nc', host, '9000'])                 fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
execFileSync('scp', [f, t]);                         fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
const cc = ['mx', 'nc', 'ne'];                       -- not reported
```

Form proposed and produced: text, since the defect shows in a command's output.

## 7. Not verified

- A real trigger measurement, which costs money and was excluded by the request.
- Windows, macOS, and any Node version other than the local one and the one CI uses.
- Skills outside this repository: one that starts `nc` from code and passed before now fails the gate.

## 8. Blast radius

Searched `static-check.mjs` for `networkCall`, `declaredHosts` and `gateItems`, and the plugin for
importers of the script. `evaluate` and `evaluateHooks` go through `gateItems`; `trigger-run.mjs`
calls both, exercised by the check that runs its gate on 28 skills and by the plugin samples of
`tests/verify.sh`.

## 9. Left for later

- `netcat`, `ssh`, `telnet` and `ftp` are not reported in any form, written as a shell command
  included. `static-checks.md` says the gate reads "a copy or remote shell to `user@host:`", and
  `ssh user@host` alone is not reported. Lam Ngoc Khuong decides whether to add them.
- Starters outside the request's scope are not read: Python's `os.spawn*`, `os.posix_spawn` and
  `asyncio.create_subprocess_exec`, and the ones of Go, Ruby, Rust, PHP and Perl.
- A package runner of two words, `npm exec`, `pnpm dlx`, `uv tool run`, is reported in a plugin's
  hook script as a shell command and not as `spawn('npm', ['exec', 'x'])`. It is another pattern of
  the gate, and `npm` is no network program by itself. Lam Ngoc Khuong decides whether it follows.
- Behind a wrapper, an option's value the pattern does not know hides the start: a computed one,
  `['timeout', String(t), 'nc', host]`, a signal, `['timeout', '-s', 'KILL', ...]`, or a long option,
  `['sudo', '--user', 'bob', ...]`. Reading any word there brought back the false report of `B1`.
- A comment between the bracket and the program's name, `spawn(/* x */ 'nc', ...)`, hides the start.
- A program name or a list built elsewhere, `const p = 'nc'; spawn(p, args)`, is not seen. The gate
  reads text and runs nothing, so this holds for every program it knows.
