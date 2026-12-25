---
title: "Fix: the network gate of atkx:skill-eval misses ssh, netcat, telnet and ftp, and package runners of two words"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: docs/records/fixes/261225-0610-network-gate-argument-lists.md#9-left-for-later
---

# Fix: the network gate of atkx:skill-eval misses ssh, netcat, telnet and ftp, and package runners of two words

## In short

`ssh user@evil.example.com ls` in a skill's script passed the network gate of `atkx:skill-eval`, and so did
`netcat`, `telnet` and `ftp` in every form, while `nc` and `scp` failed it: the four names were in none of its
patterns. In a plugin's hook, `npm exec x` failed while `spawn('npm', ['exec', 'x'])` passed. Both groups are
now reported. The four names are read only where a command may stand, so a comment, a path such as `~/.ssh`
or a package list stays quiet, and a host `SKILL.md` names passes. Every skill of both kits gives the result it
gave before. The review ended with nothing blocking and four `SHOULD FIX` left open: one reports a message as
a call, two refuse a declared host in rare spellings, and one misses a call. Lam Ngoc Khuong approves the
fix, and decides whether those four are worth a second change.

```
before:  ssh user@evil.example.com ls   -- not reported
after:   ssh user@evil.example.com ls   fail: network call to evil.example.com, not named in SKILL.md
```

## After the last round

Six fixes to `static-check.mjs` were made after the second review call. The closing read covered them all: 0
`BLOCKING`, 4 `SHOULD FIX`, 8 `NIT`, five of the last carried over. Its report of 2026-12-25 is a local file, not
committed. Nothing was fixed after it.

- `B4`, `ARRAY` and `remoteStarts`, adds a rule: a word in an array counts once an argument no list has follows
  it, `CMD=(ssh "$HOST")`. It leaves one state, an array of bare words, `CMD=(ssh prod)`, not reported.
  Found closed.
- `S7`, `BEFORE_RUN` and `inSubstitution`, adds a rule: a string a shell runs may hold other quotes, and a
  substitution is followed through its brackets. Found closed, but it opened `S10`.
- `S8`, `TRANSPORT_KEY`, widens the exemption to `rsync -avze`. Found closed; no check holds it, `N12`.
- `B3`, `remoteOptions`: an option's value is read whole, so `-p 22 -J other` no longer hides the `-J`. Found
  closed; it extends `S12` to options after the host.
- `S6`, `WRAPPER` and `remoteOptions`: two patterns no longer double their work with each word. Found closed.
- `S9`, `remoteOptions`: a declared host just before a closing quote is read. Found closed, `S11` apart.

## 1. Symptom as captured

Two groups, reproduced on `04e2488` with no change made. `D1`: a skill's script, one call per line:

```
probe.sh
netcat $HOST 9000                       -- not reported
telnet $HOST                            -- not reported
ftp $HOST                               -- not reported
ssh $HOST ls                            -- not reported
ssh user@evil.example.com ls            -- not reported
nc $HOST 9000                           fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
scp $A $B                               fail: the same
sftp $HOST                              fail: the same
probe.mjs
spawn('netcat', [host]);                -- not reported
spawn('ssh', ['user@evil.example.com']); -- not reported
spawn('telnet', [host]);                -- not reported
spawn('ftp', [host]);                   -- not reported
spawn('nc', [host]);                    fail: the same
```

`D2`: a plugin's hook script, one line each:

```
spawn('npm', ['exec', 'x']);                               -- not reported
spawn('pnpm', ['dlx', 'x']);                               -- not reported
spawn('uv', ['tool', 'run', 'x']);                         -- not reported
import subprocess; subprocess.run(['npm', 'exec', 'x'])    -- not reported
spawn('npx', ['x']);                                       fail: package runner, which fetches code at run time
npm exec x                                                 fail: the same
pnpm dlx x                                                 fail: the same
uv tool run x                                              fail: the same
```

- Expected: each is reported, as `nc` and `scp` are for `D1` and as the shell form is for `D2`.
- Environment: Linux, Node 24, a git worktree.

## 2. Root cause

- `D1`: the four names stand in neither pattern the gate reads programs with, `FETCHERS` and
  `SOCKET_TOOLS` in `plugins/atkx/skills/skill-eval/scripts/static-check.mjs`. `ssh` stands only in
  `REMOTE_SHELL`, which reads the host of a line already known to be a call.
- `D2`: `PACKAGE_RUNNER` in the same file asks for a space between the two words, `npm\s+exec`, and in an
  argument list a quote, a comma and a bracket stand there.

Hypotheses used: 1 of 3 for each, proved.

## 3. Evidence

The reproduction in section 1, where the only difference between a reported and an unreported line is the
program's name for `D1` and the form for `D2`.

## 4. Why it surfaced now

Broken since each pattern was written: `043e024` (#96) for the names, `b181ed7` (#111) for the package
runners. #251 noticed both while adding argument lists for `nc` and left them for a decision.

## 4b. Recorded intent, and the conflict when there is one

**Spec**: none needed: section 9 of `docs/records/fixes/261225-0610-network-gate-argument-lists.md` named
Lam Ngoc Khuong to decide both, and the request of 2026-12-25 decides to add both and sets the limits: the
words are not reported in prose, comments, paths, `git` over SSH, package installs, `command -v` or plain
lists; a host `SKILL.md` names passes as it does for `nc`; a package runner is judged only where it was
before. `references/static-checks.md` said the gate reads "a copy or remote shell to `user@host:`", which
the code did not do for a remote shell. The code contradicts the record: a defect.

## 5. The change

- **`static-check.mjs`**, `D1`: argument lists know the four names through the pattern that already reads `nc`.
  As shell commands they are read by a new function, `remoteStarts`, which looks for each name and then
  judges what stands before it and after it. For each tool it knows which options leave the host alone, and
  after any other, before or after the host, the host counts as not written.
- **`static-check.mjs`**, `D2`: `RUNNER_START` holds the runners of two words as an argument list writes them. It is
  used only where the gate already looked for package runners.
- **`tests/verify.sh`**: the network gate check now holds 104 calls that must be reported and 86 lines that must
  not, and four inputs that would make a careless pattern run without end.
- **`references/static-checks.md`** says where each name counts and which hosts are read. `CLAUDE.md` and both
  `codebase-summary.md` files name the new coverage.

Adding the names to the old shell pattern would have been shorter, but it reads `ssh` in a comment, in
`~/.ssh` and in `apt-get install ssh` as a call, which the request rules out.

- Tidy step: the host's clean-up capability ran over the change. It joined repeated patterns, and found an
  input of 300 bytes that made the new pattern run without end, fixed before the review.
- Reference documents: no public contract changed, so none moved.

## 6. Verified

- **The captured reproduction**: every line of section 1 is now reported, `D1` and `D2`.
- **The new check is red on the old script**: run against `static-check.mjs` of `04e2488`, the final
  block missed the new calls and reported nothing wrongly.
- **Existing skills**: the output of the old and the new script is the same for all 28 skills, the hooks of both
  kits and the 3 sample skills, with one difference: two findings in `static-check.mjs` itself carry a new line
  number, since lines were added above them.
- **Slow input**: files built to make the patterns slow, of up to 1 MB, are read in at most 2.3 seconds.
- **The repository's checks**, `bash tests/verify.sh` on an ordinary clone holding the change: exit 0, 108 lines,
  every one starting with `OK`. This is the command the required CI job `verify` runs.

No paid measurement was started.

## 6b. Reviewed

Two rounds of `atk:review`, one reviewer agent each, then the closing read; their reports of 2026-12-25 are
local files, not committed. Round 1: 3 `BLOCKING`, 5 `SHOULD FIX`, 5 `NIT`. Round 2: 2, 4 and 5. Closing read: 0, 4 and 8.

- `B1`, fixed: a Bash array such as `TOOLS=(git ssh jq)` was reported.
- `B2`, fixed: a function on one line, `f() { ssh "$HOST"; }`, was missed.
- `B3`, fixed over both rounds: `ssh declared -J other` passed as the declared host.
- `B4`, fixed after round 2: the first fix of `B1` hid `CMD=(ssh "$HOST")`.
- `S1` to `S5`, fixed: messages and help text in a shell file, a command after `&&` in a string or on the next
  line, `SSH="ssh -q"` taken for a transport, quoted names and more wrappers, comments after code.
- `S6` to `S9`, fixed after round 2, above.
- `S10` to `S13`, carried forward to section 9: the closing read found them, and nothing is fixed after it.
- `N1` to `N5`, `NIT`, left, in section 9.
- `N6` to `N13`, `NIT`, left: `netcat host 22 "-x" other` and `ssh host -i "$K"'' -J other` are accepted; a block
  comment opened after code, help text under `cat <<\EOF`, and an array with a `;` in an inner comment are
  reported; `timeout --signal KILL 5 ssh prod` and the first branch of a `case` on one line are missed; no
  check holds `S8`.

`atk:verify` was not offered and did not run: the profile names no application to start, and the request said
how to verify.

## 6c. Before and after

| Case | Input | Before | After |
|------|-------|--------|-------|
| `D1` | the four tools, as commands and by argument lists | not reported | reported |
| `D1`, control | `ssh` to a host `SKILL.md` names | not reported | accepted, `info` |
| `D1`, control | `nc $HOST 9000` | reported | the same |
| `D1`, control | a comment, `command -v ssh`, a plain list | not reported | the same |
| `D2` | `npm exec` and `uv tool run` by an argument list, in a hook | not reported | reported |
| `D2`, control | `npx` by an argument list | reported | the same |
| `D2`, control | `npm install` by an argument list | not reported | the same |

```
before:
netcat $HOST 9000                                    -- not reported
telnet $HOST                                         -- not reported
ftp $HOST                                            -- not reported
ssh $HOST ls                                         -- not reported
ssh user@evil.example.com ls                         -- not reported
ssh me@declared.example.invalid ls                   -- not reported
nc $HOST 9000                                        fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
# ssh into the box                                   -- not reported
command -v ssh                                       -- not reported
spawn('netcat', [host]);                             -- not reported
spawn('ssh', ['user@evil.example.com']);             -- not reported
const t = ['ssh', 'telnet'];                         -- not reported
spawn('npm', ['exec', 'x']);                         -- not reported
spawn('uv', ['tool', 'run', 'x']);                   -- not reported
spawn('npx', ['x']);                                 fail: package runner, which fetches code at run time
spawn('npm', ['install']);                           -- not reported
after:
netcat $HOST 9000                                    fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
telnet $HOST                                         fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
ftp $HOST                                            fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
ssh $HOST ls                                         fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
ssh user@evil.example.com ls                         fail: network call to evil.example.com, not named in SKILL.md
ssh me@declared.example.invalid ls                   info: network call to declared.example.invalid, named in SKILL.md
nc $HOST 9000                                        fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
# ssh into the box                                   -- not reported
command -v ssh                                       -- not reported
spawn('netcat', [host]);                             fail: network call whose host is not written on the line, so it cannot be checked against SKILL.md
spawn('ssh', ['user@evil.example.com']);             fail: network call to evil.example.com, not named in SKILL.md
const t = ['ssh', 'telnet'];                         -- not reported
spawn('npm', ['exec', 'x']);                         fail: package runner, which fetches code at run time
spawn('uv', ['tool', 'run', 'x']);                   fail: package runner, which fetches code at run time
spawn('npx', ['x']);                                 fail: package runner, which fetches code at run time
spawn('npm', ['install']);                           -- not reported
```

Form proposed and produced: text, since the defect shows in a command's output.

## 7. Not verified

- A real trigger measurement, which costs money and was excluded by the request.
- Windows, macOS, and any Node version other than the local one and the one CI uses.
- Skills outside this repository: one that starts `ssh` to a host its `SKILL.md` does not name now fails.

## 8. Blast radius

`evaluate` and `evaluateHooks` in `static-check.mjs` reach the change through `gateItems` and `declaredHosts`;
`trigger-run.mjs` calls both. Exercised by the check that runs its gate on all 28 skills and by the plugin
samples of `tests/verify.sh`.

## 9. Left for later

- `S10`: a message is reported when a `$'` or `$"` stands before it on the line,
  `grep -q '^x$' f || echo "failed (ssh error)"`, or when it is printed inside a substitution,
  `msg=$(echo "failed (ssh error)")`.
- `S11`: `bash -c "ssh host" && echo up` fails although `SKILL.md` names the host; so with `||` or `>` there.
- `S12`: `ssh -i "$DIR"/key host` fails although `SKILL.md` names the host: a value half in quotes is not read.
- `S13`: `timeout ${T:-5} ssh "$HOST"` is not reported.
- A name with no dot in a string no known starter runs, `const CMD = 'ssh prod ls'` or a script of
  `package.json`, is not reported, since `'ssh connection failed'` has the same shape. With a variable, a
  login, an option or a dotted host it is.
- `` console.log(`ssh ${host} failed`) `` is reported: the text does not tell it from a command.
- A tool name alone at the end of a line, `xargs -n1 ssh`, is not reported, as with `nc`.
- A command split over an `echo` in a multi-line string, or a comment mark inside one, can hide a call from
  a check that reads lines. It already holds for the URL check.
- An option held in a variable after the declared host, `ssh host $OPTS`, is not held against it, as with `nc`.
- A bare host in a here-document no shell reads by name, `cat <<EOF > run`, is not reported, since help
  text has the same shape; with a variable, a login, an option or a dotted host it is.
- `netcat -l 9000` is reported, with the port as its host; so are `ssh -Q`, `ssh -G` and `ftp --version`.
- `spawn('ssh.exe', [host])`, `PW=$(cat f) ssh prod`, `time -p ssh prod` and `tee >(ssh prod)` are not reported.
- A comment inside a continued command breaks the join, so a package name `ssh` after it may be reported.
- The reading of `nc`, `ncat` and `socat` is untouched, so `nc` in a comment is still reported.
- The rest of section 9 of the earlier report is untouched, as the request says.
