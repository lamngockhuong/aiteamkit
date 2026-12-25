---
title: "Fix: the trigger runner of atkx:skill-eval refuses to measure any atk skill"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

# Fix: the trigger runner of atkx:skill-eval refuses to measure any atk skill

## In short

Asking the trigger runner of `atkx:skill-eval` for the free count of `atk:fix` came back
`gate-failed`, and so did the same request for 26 of the 27 skills in this repository. The cause is
one invisible character, a byte-order mark, typed directly into a regex of `atk:security`'s
supply-chain scan: the runner refuses to start a plugin whose files hold characters a reader cannot
see. The character is now written `\uFEFF` there and in the same regex of the runner's own static
check, and both scripts still strip a leading byte-order mark as before. The 26 skills now pass;
`atk:security` stays refused for seven other findings that this fix does not touch. Lam Ngoc Khuong
approves the fix and decides whether `tests/verify.sh` gains a check that `atk` passes this gate,
which is recommended as a follow-up.

```
before: "status": "gate-failed"   (atk:fix, exit 3)
after:  "status": "dry-run"       (atk:fix, exit 0)
```

## After the last round

Nothing was fixed after a review call, so there was nothing to read again.

## 1. Symptom as captured

On branch `fix/bom-in-script-regex` at `452aa34`, with no change made:

```
$ node plugins/atkx/skills/skill-eval/scripts/trigger-run.mjs plugins/atk/skills/fix --dry-run
{
  "status": "gate-failed",
  "detail": "the processes registered by <repo>/plugins/atk failed the static check (unreadable); a session would run them, so triggers are not measured",
  "hookFindings": [
    {
      "plugin": "<repo>/plugins/atk",
      "id": "gate-unreadable",
      "kind": "unreadable",
      "status": "fail",
      "file": "skills/security/scripts/supply-chain-scan.mjs",
      "line": 1,
      "detail": "invisible or bidirectional control characters, so the text read is not the text that runs"
    }
  ]
}
exit 3
```

- Input: the free `--dry-run` of any skill of `atk`, or of `atkx`, which depends on `atk`. The one
  exception is `atk:security`, refused earlier by a different check, per section 9.
- Observed: `gate-failed`, exit 3.
- Expected: `dry-run`, exit 0, with the count of sessions a run would start.
- Environment: Linux, Node, a clone and a git worktree of this repository alike. `<repo>` replaces
  the local path; nothing else is edited.

## 2. Root cause

The source of `supply-chain-scan.mjs` holds the byte-order mark itself, an invisible character,
inside the regex that strips one, and the runner's gate refuses a plugin that starts processes and
holds an invisible character in any file, because a person reading that file does not see what runs.

- Location: `plugins/atk/skills/security/scripts/supply-chain-scan.mjs:79`
- The gate: the `INVISIBLE` pattern of `plugins/atkx/skills/skill-eval/scripts/static-check.mjs`
  (`:743`), applied by `evaluateHooks` (`:962`), which `trigger-run.mjs` calls on the plugin and on
  each plugin it depends on. `atk` registers two hooks, so the check applies to every file in it.
- The same character sat in `parseFrontmatter` of `static-check.mjs` (`:108`). It refused nothing,
  since `atkx` registers no process, and would the day `atkx` gains a hook.

Hypotheses used: 1 of 3, proved.

## 3. Evidence

The gate's own pattern, read out of `static-check.mjs` and run over both files, then over the same
text with only that character replaced by its escape:

```
plugins/atk/skills/security/scripts/supply-chain-scan.mjs:79 U+FEFF
  only change: literal -> escape, gate matches: false
plugins/atkx/skills/skill-eval/scripts/static-check.mjs:108 U+FEFF
  only change: literal -> escape, gate matches: false
```

One match per file, and none once it is an escape. No other tracked file holds a literal U+FEFF.

## 4. Why it surfaced now

The gate has read for invisible characters since `b181ed7` (2026-10-09, "fix(skill-eval): start no
plugin process whose code the person has not read (#111)"). The scan arrived with `cfc9dba`
(2026-11-09, "feat: give atk:security a supply-chain scan ... (#208)") and brought the character into
`atk`. `tests/verify.sh` runs the runner on a sample skill and on plugins it builds, never on
`atk` itself, so nothing failed on that day. The one in `static-check.mjs` dates from `043e024` (2026-10-02).

## 4b. Recorded intent, and the conflict when there is one

**Spec**: none needed: a tool that refuses its own kit's skills contradicts
`docs/trigger-eval-measurement.md`, whose example measures `plugins/atk/skills/review`.

The records confirm both halves and contradict neither. The comment above `INVISIBLE` says the gate
means to refuse text that "reads differently from what runs", so the gate is right and stays as it
is. The comment on the changed line says the mark is stripped because "npm and pip both skip" it, so
the stripping stays too. The request asked for the escape by name.

## 5. The change

One character in each of two files: the literal U+FEFF inside `text.replace(/^.../, '')` became the
escape `\uFEFF`, the form `static-check.mjs` already uses in its two other patterns. It is the
smallest change that removes the cause. Changing the gate instead would have weakened a check that
was right.

- Tidy step: the host's clean-up capability ran over the two lines and changed nothing.
- Reference documents: no public contract changed, so none moved.

## 6. Verified

- **The captured reproduction**, on an ordinary clone holding the change: `dry-run`, exit 0. In a git
  worktree the gate passes too, and the runner then stops at `no-seed`, a limit of worktrees that
  this fix does not concern.
- **Every skill**, `--dry-run` on two clones, base and fix: 0 of 27 pass before, 26 of 27 after.
- **Stripping the mark**: the cases of section 6c, identical on both sides.
- **The repository's checks**, `bash tests/verify.sh` on the clone holding the change: exit 0, 104
  lines, every one starting with `OK`. This is the command the required CI job `verify` runs. It
  covers the scan reading a `package.json` that opens with the mark.

No paid measurement was started.

## 6b. Reviewed

One round of `atk:review`, one reviewer agent, 4 changed lines: 0 `BLOCKING`, 1 `SHOULD FIX`, 1 `NIT`.
Its report of 2026-12-25 is a local file, not committed.

- `S1`, `SHOULD FIX`, carried forward: `tests/verify.sh` never runs the gate on `atk`, so this defect
  could return with CI green. It is separate work: a new required check over every file of the
  plugin, which was not requested and would hold for branches already in progress. Lam Ngoc Khuong
  decides.
- `N1`, `NIT`, left: no test gives `parseFrontmatter` a `SKILL.md` that opens with the mark.

The review also corrected three statements of this report: this file's time, the exception in
section 1, and what `tests/verify.sh` runs the runner on, in section 4.

`atk:verify` was not offered and did not run: the profile names no application to start, and the
request said how to verify.

## 6c. Before and after

| Case | Input | Before | After |
|------|-------|--------|-------|
| C1 | `trigger-run.mjs plugins/atk/skills/fix --dry-run` | `gate-failed`, exit 3 | `dry-run`, exit 0 |
| C2 | the same for all 27 skills | 0 pass | 26 pass |
| C3, control | the same for `plugins/atk/skills/security` | `gate-failed`, 7 findings | the same |
| C4, control | the scan on a `package.json` opening with the mark, one without, one with it mid-file | first two read, third refused | the same |
| C5, control | `parseFrontmatter` with the mark leading, absent, doubled, on line 2 | first two parse, last two refused | the same |

C1 and C2, one line per distinct result, with its count:

```
before:  26 exit 3  gate-failed skills/security/scripts/supply-chain-scan.mjs: invisible or bidirectional control characters, so the text read is not the text that runs
          1 exit 3  gate-failed the static check found 0 credential and 7 security gate findings; fix them before measuring triggers
after:   26 exit 0  dry-run
          1 exit 3  gate-failed the static check found 0 credential and 7 security gate findings; fix them before measuring triggers
```

C4 and C5, the same output before and after:

```
== supply-chain-scan
complete: false | reason: mid/package.json: not valid JSON
no-lockfile bom/package.json
no-lockfile plain/package.json
== parseFrontmatter
leading BOM: {"ok":true,"data":{"name":"x"}}
no BOM: {"ok":true,"data":{"name":"x"}}
two BOMs: {"ok":false,"error":"SKILL.md does not open with a --- line"}
BOM on line 2: {"ok":false,"error":"line 2 is not a top-level key"}
```

Form proposed and produced: text, since the defect shows in a command's output. The lines above are
a script's summary of each JSON result, its status, exit code and findings.

## 7. Not verified

- A real trigger measurement, which costs money and was excluded by the request. Only the free gate
  was run.
- Windows, macOS, and any Node version other than the local one and the one CI uses.

## 8. Blast radius

Searched the tracked files for both script names, `parseFrontmatter` and `trigger-run.mjs`.

- `supply-chain-scan.mjs` is run by `atk:security` and by `tests/verify.sh`: exercised.
- `parseFrontmatter` is called twice, in `static-check.mjs:459` and `:537`: exercised by
  `tests/verify.sh` and by the dry runs.
- `trigger-run.mjs` and `tests/bench/lib/isolate.mjs` import `static-check.mjs`: exercised by the dry
  runs and by the free benchmark checks of `tests/verify.sh`.

## 9. Left for later

- `atk:security` alone is still refused, by a different check: seven `gate-network` findings in
  `scripts/lib/git-history-stream.mjs`, `line-login-removal.mjs`, `package-candidates.mjs` and
  `public-tld-labels.mjs`. They were there before this fix. Whether they are false matches of the
  gate or something to declare in `SKILL.md` was not investigated.
- `S1` of the review: `tests/verify.sh` has no check that `atk` itself passes the runner's gate, so another invisible
  character in any of its files would stop every measurement again without failing CI.
