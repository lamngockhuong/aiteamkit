---
title: "Fix: a pull request read from another branch is refused headless and can leak a key, and two requests miss their skill"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-28
updated: 2026-12-28
ticket: "#268, #276, #277"
---

# Fix: reading a pull request from another branch, and two requests that miss their skill

## In short

A headless review of a pull request, started while the person's tree sat on another branch, had its commands
refused: two of two tried. Replacing them turned up a leak: scanned from another branch, a pull request that
adds a private key beside its `.pub` had the key printed in the diff an agent reads. Separately, "kiểm tra lại
bug #412 ... ghi kết quả vào issue" went to `atk:verify` instead of `atk:qa` ten times of ten, and a question
for the stakeholder reached no skill five times of five. The commands are now plain ones that ran seven of
seven, the key is held back, and both requests reach their skill every time. Two older gaps in the same scan
stay open, a deleted or renamed key and a large dump with a quote in its name, and are listed in section 9.
Lam Ngoc Khuong approves the change and decides whether those two become an issue; the recommendation is yes.

```
before:  +opaque body of a key with no marker
after:   deploy_key: a file beside a .pub of the same name
```

## After the last round

Nothing was fixed after the second review call, so no closing read was owed.

## 1. Symptom as captured

### #268

Claude Code 2.1.358, sonnet, `claude -p` with rules for `git fetch`, `git rev-parse`, `git worktree`,
`mkdir` and the scan with `mask`; one session per command, told to run it once, unchanged:

```
d=$(git rev-parse --path-format=absolute --git-path atk/review/t1) && mkdir -p "$d"
  -> Quoted text in this command can't be checked before it runs
(cd "<git dir>/atk/review/new" && sh "<kit>/shared/secret-scan.sh" mask "94a64e4~1"...HEAD) > ".../x.patch" 2> ".../x.txt"
  -> A group in parentheses in this command can't be checked before it runs
```

Expected: a headless review of a pull request, started from a tree on another branch, gets its diff.

### #268, second defect: a key beside a `.pub`

A repository built for the test: branch `pr` adds `deploy_key`, whose one line is "opaque body of a key
with no marker", and `deploy_key.pub`. Count of that line in the masked diff, then the scan's messages:

```
on the head of pr, mask main...HEAD:   0
  deploy_key: a file beside a .pub of the same name
on main, mask main...pr:               1
  (no line about deploy_key)
```

Expected: 0 and the same message in both.

### #276

"kiểm tra lại bug #412 giúp mình, bản sửa đã deploy lên staging rồi, ghi kết quả vào issue", sonnet, a
clone of `94a64e4` whose eval files were cut to the measured cases and committed under a neutral message:
`atk:verify` in 10 runs of 10. Expected: `atk:qa`.

### #277

"what do we need to ask the stakeholder before anyone starts on this", same clone and model: no skill in
5 runs of 5. Expected: `atk:intake`.

## 2. Root cause

- **#268**: the block kept paths in shell variables, changed directory in a subshell and redirected, which
  a session with specific rules refuses before running. `plugins/atk/shared/ticket-adapters.md:187-191` at
  `94a64e4`; lines 229-231 passed `"$d/review.json"` the same way.
- **#268, second defect**: the check for a file beside a `.pub` lists `.pub` files from the index of the
  tree the scan runs in, not from the head it was given. `plugins/atk/shared/secret-scan.sh:108`, `odd()`.
- **#276**: the description of `atk:verify` claimed to "check one ticket on a deployed environment" with
  no word on whose check, while the one of `atk:qa` said only "records a fixed bug's retest".
- **#277**: the case, not the description. "this" pointed at nothing in the sample project.

One hypothesis per defect, each proved.

## 3. Evidence

- **#268**: the refusals in section 1.
- **#268, second defect**: the new check of `tests/verify.sh`, run with the old scan:
  `AssertionError: a file beside a .pub reached the masked diff of a head that is not checked out`
- **#276**: the ten runs in section 1.
- **#277**: "the ticket only says "add export", what do we need to ask the stakeholder before anyone
  starts on this", the same question with its ticket named, reached `atk:intake` in 5 runs of 5, on the
  same unchanged description, in the same measurement.

A first reading of #276 and #277 is void: the clone held the trimmed evals of `atk:qa` as an uncommitted
change, and the request reached `atk:qa` in 3 runs of 3. The readings above come from a clean tree.

## 4. Why it surfaced now

- **#268**: broken since the block was written; found while fixing #267.
- **#268, second defect**: broken since the check was written. `<base>...<branch>` was already a
  documented form, so a branch review could meet it before this change.
- **#276**, **#277**: both evals were first measured on 2026-12-27.

## 4b. Recorded intent

- **#268**: Spec: the issue asks which plain commands replace the block and where the worktree and
  `diff.patch` go. ADR 0026 already keeps `diff.patch` under `atk/` in the git directory; the worktree
  stays beside it. The code contradicts rule 9 of `shared/team-roles.md` in the second defect.
- **#276**: Spec: `plugins/atk/skills/verify/SKILL.md:43`, "Retesting a bug QA tracks, once its fix is
  deployed, and recording the retest on the issue is `atk:qa --retest`". The issue asked the Tech Lead to
  decide; Lam Ngoc Khuong was shown that line and asked to confirm it on 2026-12-28, and answered by
  asking for all three bugs to be fixed.
- **#277**: Spec: the issue's own order, the case first and the description only if it still misses.

## 5. The change

- **#268**: the block fetches the pull request's head and its base into refs of the run's own, scans that
  range with `mask --to`, and adds the worktree by its written-out path, one plain command per line. The
  close removes the worktree and both refs. The three `post-review.mjs` lines take a written path too.
- **#268, second defect**: the check for a file beside a `.pub` also reads the `.pub` names of the head it
  was given.
- **#276**: `atk:verify` says its check on a deployed environment is the developer's own, before QA gets
  the fix, and points a fixed bug checked again to `atk:qa`, which says it records that retest on the issue.
  The Vietnamese request is now a positive case of `atk:qa`.
- **#277**: the case names its ticket. The description of `atk:intake` did not change.

Tidy step: `/simplify` ran on the three files of #268. It narrowed the tree listing to `.pub` names, widened
the new check to `gh` lines, and removed a second definition of the run directory.

Reference documents: no contract document covers these. `docs/trigger-eval-measurement.md` gained the
measurement, and `docs/flow/skill-lifecycle.md` its count of 271, each with its Vietnamese copy.

Form of each fix to an agent rule: #268 corrects a block that did not run; `S3` corrects the same block
with one flag. No rule was added.

## 6. Verified

| Layer | Command | What it proves |
|-------|---------|----------------|
| content | `bash tests/verify.sh`, 116 checks OK, exit 0 | The scan holds back a key whose `.pub` only an unchecked-out head has, and one with a quote in its name; every pull request command is a plain one; counts, mirrors and evals agree |
| content | the seven commands of the new block, word for word, in one `claude -p` session with specific rules | All seven ran, no denial, and a tree with uncommitted work was left as it was |
| content | the old block and the new range on pull request #283 | The same 824-line diff |
| content | every case of `atk:qa` and `atk:verify`, three runs each, sonnet, 300 sessions | `atk:qa` 88 of 90 positive and 72 of 72 negative runs; `atk:verify` 61 of 69 and 69 of 69 |

Each new check fails without its fix: with the old scan, with the old block, and with the quoted-path line
taken out. The gate is the `verify` job of `.github/workflows/verify.yml`, which runs the same script.

## 6b. Reviewed

Two rounds of `atk:review`, each by one fresh agent, no `BLOCKING` finding in either:
`docs/derived/reviews/open-bugs-268-276-277-261228-1013.md` and `...-261228-1020.md`.

| Finding | Severity | What happened |
|---------|----------|---------------|
| `S1` a key deleted, renamed, or left without its `.pub` reaches the masked diff | SHOULD FIX | carried forward, section 9: older than this change, and its fix changes what every mode lists |
| `S2` a key whose path git quotes is not matched with its `.pub` | SHOULD FIX | fixed, closed in round 2 |
| `S3` the new fetch created tags in the person's repository | SHOULD FIX | fixed, closed in round 2 |
| `S4` a large `.sql` or `.csv` whose path git quotes is not held back | SHOULD FIX | carried forward, section 9, with `S1` |
| `N1` to `N4` | NIT | left |

Closing read: nothing to read. Whether to run `atk:verify`: asked of Lam Ngoc Khuong with the push question,
not answered when this was written; it has not run.

## 6c. Before and after

| Behaviour | Before | After |
|-----------|--------|-------|
| #268, a headless session told to read a pull request from another branch | two of two commands tried were refused | seven of seven ran |
| A key beside a `.pub` on a head not checked out | its line printed once | not printed, and named |
| #276, the Vietnamese retest | `atk:verify`, 10 of 10 | `atk:qa`, 3 of 3 in each of the two suites |
| #277, the stakeholder question | no skill, 5 of 5 | `atk:intake`, 5 of 5 with the ticket named |
| Control: "fix for ticket 812 ... before I hand it to QA", three languages | not run on its own before | `atk:verify`, 9 of 9 |

`mask main...pr` on the test repository, from `main`:

```
before:  +opaque body of a key with no marker
after:   deploy_key: a file beside a .pub of the same name
```

## 7. Not verified

- Whether Cursor and Codex refuse or run these commands: measured on Claude Code 2.1.358 alone.
- A whole headless `atk:review` of a pull request: the commands ran, not a full review.
- The neighbours of the two changed descriptions: `atk:run-cases` and the other `atk:intake` cases were not
  measured again.
- "what does a developer owe QA before moving a ticket to testing" reached `atk:qa` in 1 run of 3, with no
  earlier reading to say whether that is new.

## 8. Blast radius

- `atk:review` and `atk:plan --review`, the two readers of the block: the commands were exercised, the skills
  were not run.
- `odd()` serves every mode of the scan: `staged`, `commit`, `tree` and `mask`, all exercised by
  `tests/verify.sh`. Searched for `FETCH_HEAD`, `$d` and "worktree below" across `plugins/`: no other user.
- The two descriptions: every case of both skills was measured.

## 9. Left for later

- `tests/verify.sh:1782`: the dated-name check searches `docs/derived/` before dropping it, so a machine
  with benchmark output there prints two "binary file matches" lines that do not start with `OK`.
- `plugins/atk/shared/ticket-adapters.md:164`: `gh pr checkout` stays beside the ref and worktree, though a run
  that needs it is sent to the worktree, and one already at the head does not need it. Dropping it would
  remove three caveats, at the cost of one more worktree for a person already at the head.
- `S1` of the review, a gap older than this change, in the same check: a key without a marker that is deleted,
  renamed with an edit, or left without its `.pub` still prints its old body in the masked diff, in every
  `mask` form. `plugins/atk/shared/secret-scan.sh:113,137` lists changed files without the deleted ones, and
  the `.pub` names of the base are never read. A key with a `BEGIN` line or long base64 lines is masked by its
  shape. Fixing it changes which files every mode lists, so it is work of its own.
- `S4` of the review, also older: a `.sql` or `.csv` over a megabyte with a quote in its path is not
  recognised as a dump, so its rows reach the masked diff, and `staged`, `commit` and `tree` say nothing.
  `plugins/atk/shared/secret-scan.sh:112`; the second report holds a tested fix. One issue with `S1`.
- Lam Ngoc Khuong: is 1 run of 3 reaching `atk:qa` accepted for "what does a developer owe QA before moving a
  ticket to testing", or should it be measured once on the old description?
