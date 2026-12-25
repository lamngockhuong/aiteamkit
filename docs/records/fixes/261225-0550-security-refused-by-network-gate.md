---
title: "Fix: the trigger runner of atkx:skill-eval refuses to measure atk:security"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: docs/records/fixes/261225-0528-trigger-runner-refuses-atk-literal-bom.md#S1
---

# Fix: the trigger runner of atkx:skill-eval refuses to measure atk:security

## In short

Asking the trigger runner of `atkx:skill-eval` for the free count of `atk:security` came back
`gate-failed`. Its safety gate looks for the names of network commands, and seven lines of the skill
held one while calling nothing: `scp` in comments, a constant named `SCP`, and the country code `nc`
in a list. Those lines are now worded without the name, and the gate itself is unchanged, since every
way of teaching it to skip them would also have let a real call through. `tests/verify.sh` now runs
the runner's gate on every skill of both kits, so the next change that makes it refuse one fails in
CI. Lam Ngoc Khuong approves the fix.

```
before: "status": "gate-failed"   (atk:security, exit 3)
after:  "status": "dry-run"       (atk:security, exit 0)
```

## After the last round

Nothing was fixed after the second review call, so there was nothing to read again.

## 1. Symptom as captured

On branch `fix/trigger-gate-covers-kit` at `0bbb915`, with no change made:

```
$ node plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs plugins/atk/skills/security --dry-run
{
  "status": "gate-failed",
  "detail": "the static check found 0 credential and 7 security gate findings; fix them before measuring triggers"
}
exit 3
```

`static-check.mjs` on the same skill names the seven, all `gate-network`, all under `scripts/lib/`:

```
git-history-stream.mjs:132   network call whose host is not written on the line, so it cannot be checked against SKILL.md
line-login-removal.mjs:4     the same
line-login-removal.mjs:20    the same
line-login-removal.mjs:22    the same
package-candidates.mjs:17    the same
package-candidates.mjs:31    the same
public-tld-labels.mjs:15     network call to ne, not named in SKILL.md
```

- Expected: the gate passes, since `atk:security` makes no network call.
- The second half of the request: `tests/verify.sh` runs this gate on sample skills and on none of the
  repository's own, so a change that makes the runner refuse `atk` passes CI. The byte-order mark
  fixed in #246 did.
- Environment: Linux, Node 24, a git worktree and a clone alike.

## 2. Root cause

The network gate matches the name of a command anywhere on a line of a script, and seven lines of
`atk:security` held such a name while calling nothing: `scp` in four comments, a constant named `SCP`
on two lines, and the country code `nc` followed by `ne` in a list of labels.

- Location: the seven lines above.
- The gate: `NETWORK`, `SOCKETS` and `networkCall` in
  `plugins/atkx/skills/skill-eval/scripts/static-check.mjs`, applied by `evaluate`, which
  `trigger-run.mjs` calls before anything else.

Hypotheses used: 1 of 3, proved.

## 3. Evidence

The gate's own two patterns, loaded from `static-check.mjs` and run over the seven lines, printing
what each matched:

```
git-history-stream.mjs:132 matched " scp" by NETWORK; comment line: true
line-login-removal.mjs:4 matched " scp" by NETWORK; comment line: true
line-login-removal.mjs:20 matched " SCP" by NETWORK; comment line: false
line-login-removal.mjs:22 matched "(SCP" by NETWORK; comment line: false
package-candidates.mjs:17 matched " scp" by NETWORK; comment line: true
package-candidates.mjs:31 matched " scp" by NETWORK; comment line: false
public-tld-labels.mjs:15 matched " nc n" by SOCKETS; comment line: false
```

That none of them is a call: the check of `tests/verify.sh` on the scripts of `atk:security` already
holds that no script of the skill imports a network module or calls `fetch`, and that every process
it starts is `git`. It passed before this change.

## 4. Why it surfaced now

`a765694` (#204), `cfc9dba` (#208) and `bb7a8d7` (#212) brought the lines in; the gate has matched
names this way since `043e024` (#96). No check ran the gate on the repository's own skills, so nothing failed then.

## 4b. Recorded intent, and the conflict when there is one

**Spec**: none needed: a tool that refuses its own kit's skill for lines that call nothing.

`references/static-checks.md` of `atkx:skill-eval` says a call whose host cannot be read fails, and
exempts comment lines for one thing only, a bare URL. So matching a command's name in a comment is
the gate as recorded, and the request says it may not be loosened without asking. The fix leaves it
alone.

## 5. The change

- **Four files of `atk:security`**: the comments say "a scheme-less `user@host:path`" instead of
  naming the copy command, the constant `SCP` is `HOST_PATH`, and the country codes are separated by
  commas, so `nc` is never followed by a space wherever the list wraps. Nothing they compute changed.
- **`tests/verify.sh`**, two checks. The first runs `trigger-run.mjs --dry-run`, which is free, on
  every skill of `atk` and `atkx`, and names the file and line of whatever refuses one. The second
  gives the gate four lines that only mention, which must pass, and eight real `scp` and `nc` calls,
  which must each be reported at its line.
- **`CLAUDE.md` and both `codebase-summary.md` files** describe the two checks.

Why the gate was left alone: the obvious loosening is to skip comment lines, and a line opening with
`//` can still run. Both of these printed their text:

```
$ bash bypass.sh   # holds: //usr/bin/env echo "a line opening with // ran in a shell"
a line opening with // ran in a shell
$ node b.mjs       # holds: // note, then U+2028, then console.log("a line opening with // ran in node")
a line opening with // ran in node
```

- Tidy step: the host's clean-up capability ran over the change. It brought the commas in place of a
  line break held by a comment, one sample script in place of four copied files, and a simpler
  failure message.
- Reference documents: no public contract changed, so none moved.

## 6. Verified

- **The captured reproduction**, on an ordinary clone holding the change: `dry-run`, exit 0. In a git
  worktree the gate passes too, and the runner then stops at `no-seed`, a limit of worktrees.
- **The new checks fail when they should**, each tried on a clone and then undone:

  ```
  clean                          OK trigger runner gate passes 27 skills
                                 OK network gate reports 8 real calls and none of 4 mentions
  byte-order mark put back       gate-failed: ... skills/security/scripts/supply-chain-scan.mjs:1: invisible or bidirectional control characters, so the text read is not the text that runs (27 skills, ...)
  byte-order mark removed        OK trigger runner gate passes 27 skills
  old wording restored           gate-failed on the same seven lines as section 1
  gate made to skip comments     the gate missed the calls at [('gate-network', 8), ('gate-network', 9), ('gate-network', 12)]
  ```

- **The four files still compute the same**: 249 country codes, the same set, and the same results of
  `withoutLogins` and `hostOf` on four samples, old against new.
- **The repository's checks**, `bash tests/verify.sh` on the clone holding the change: exit 0, 106
  lines, every one starting with `OK`.
  This is the command the required CI job `verify` runs.

The figures above were taken at 27 skills. The branch was then rebased on `12180ff` (#245), which adds
`atkx:request-audit`; the new skill passes the gate too, 28 of 28, and the full script was run again.

No paid measurement was started.

## 6b. Reviewed

Two rounds of `atk:review`, one reviewer agent each; their reports of 2026-12-25 are local files, not
committed. Round 1: 0 `BLOCKING`, 2 `SHOULD FIX`, 1 `NIT`. Round 2, on what the fixes touched: 0
`BLOCKING`, 0 `SHOULD FIX`, the same `NIT`.

- `S1`, fixed by correcting a false sentence: `CLAUDE.md` said an invisible character in either kit
  fails the new check; it does so in `atk` alone, per section 9.
- `S2`, fixed the same way in `CLAUDE.md`, both `codebase-summary.md` files and the comment in
  `tests/verify.sh`: a real `nc` call is reported when written as a shell command, not from an
  argument list.
- `N1`, `NIT`, left, per section 9.

`atk:verify` was not offered and did not run: the profile names no application to start, and the
request said how to verify.

## 6c. Before and after

| Case | Input | Before | After |
|------|-------|--------|-------|
| C1 | `trigger-run.mjs plugins/atk/skills/security --dry-run` | `gate-failed`, 7 findings, exit 3 | `dry-run`, exit 0 |
| C2 | the same for all 27 skills | 26 pass | 27 pass |
| C3, control | the same for `tests/skill-eval-fixtures/malicious-skill` | `gate-failed`, 6 findings | the same |
| C4, control | eight real `scp` and `nc` calls in a script | 8 reported | 8 reported |

```
C1 before: "status": "gate-failed", "detail": "the static check found 0 credential and 7 security gate findings; fix them before measuring triggers"
C1 after:  "status": "dry-run", "fullName": "atk:security"
C3 both:   "status": "gate-failed", "detail": "the static check found 0 credential and 6 security gate findings; fix them before measuring triggers"
```

Form proposed and produced: text, since the defect shows in a command's output. C1 after is cut to its
first fields.

## 7. Not verified

- A real trigger measurement, which costs money and was excluded by the request.
- Windows, macOS, and any Node version other than the local one and the one CI uses.

## 8. Blast radius

Searched the tracked files for the four file names and their exports. `history-scan.mjs`,
`supply-chain-scan.mjs` and the other files of `scripts/lib/` use them, and `tests/verify.sh` runs both
scans on histories and trees it builds: exercised. `SCP` was local to its file.

## 9. Left for later

- The gate does not report a socket tool started from code by an argument list,
  `execFileSync('nc', [host, '9000'])`, while it does report the same form with `scp`. This was so
  before the change. Lam Ngoc Khuong decides whether the gate should.
- `N1` of the review: in a worktree the first check accepts any `no-seed`, also the one the runner
  gives when `git ls-files` fails, before it has read the plugin's processes. CI runs on a clone,
  where only `dry-run` passes.
- A byte-order mark in a script of `atkx` is not caught by the new check: the runner looks for such
  characters only in a plugin that starts processes, and `atkx` starts none, so nothing is refused.
