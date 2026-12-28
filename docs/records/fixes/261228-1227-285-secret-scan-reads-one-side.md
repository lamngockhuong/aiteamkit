---
title: "Fix: the secret scan prints a deleted or renamed key, and misses a large dump whose path git quotes"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-28
updated: 2026-12-28
ticket: "#285"
---

# Fix: the secret scan knew an unread file by one side of a diff and one spelling of its name

## In short

A pull request that removes a leaked private key together with its `.pub` had the old key printed in the diff an
agent reads, with nothing in the list of what was held back. The scan recognised such a key only in the new
state of the files, so a key deleted, renamed or left without its `.pub` was plain text to it. A database dump
over a megabyte with a quote in its name was missed for a second reason, git's own quoting of the name, and
there every mode said nothing. The scan now looks at both sides of a change and at the real name of a file.
Trying the neighbours of the two reported cases found the same leak for a deleted, shrunk or renamed dump, a
copied key, and a key renamed to `deploy.pem`; they are closed by the same change. No mode stopped reporting a
file it reported before. Lam Ngoc Khuong approves the change.

```
before:  (nothing named; the 12 lines of the key in the masked diff)
after:   d: a file beside a .pub of the same name
```

## After the last round

Nothing was fixed after the second review call, so no closing read was owed.

## 1. Symptom as captured

`plugins/atk/shared/secret-scan.sh` leaves a private key beside its `.pub`, and a `.sql` or `.csv` over a
megabyte, unread in every mode. Each case below was built in a throwaway repository with synthetic values, a
key body of twelve plain lines with no `BEGIN` marker and a dump of 1100 rows, git 2.56.1, `sh` being dash.
`LEAK` means the content was in the masked diff. The scan of `a18dc44`, the case with its new path:

```
key deleted with .pub
   worktree     exit 0  LEAK   not named
   cached       exit 0  LEAK   not named
   main...HEAD  exit 0  LEAK   not named
   main..HEAD   exit 0  LEAK   not named
   main...pr    exit 0  LEAK   not named
key edited, .pub removed
   worktree     exit 1  clean  d: a file beside a .pub of the same name
   cached       exit 0  LEAK   not named
   main...HEAD  exit 0  LEAK   not named
   main...pr    exit 0  LEAK   not named
key renamed+edited, .pub stays
   worktree     exit 0  LEAK   not named
   cached       exit 0  LEAK   not named
   main...pr    exit 0  LEAK   not named
quoted dump added
   worktree     exit 0  LEAK   not named
   cached       exit 0  LEAK   not named
   staged       exit 0  clean  not named
   commit       exit 0  clean  not named
   tree         exit 0  clean  not named
   main...pr    exit 0  LEAK   not named
```

Expected: the file named, its content in no output, in every mode. In `staged`, `commit` and `tree` no value
is ever printed; the defect there is the silence.

Trying the neighbours of those cases found the same leak in six more, none of them in #285: a key deleted
while its `.pub` stays, a key copied, a dump deleted, a dump cut to under a megabyte, a dump renamed and
edited, and a key renamed to a name the scan already leaves out, `deploy` to `deploy.pem`. `tree` also read,
line by line, a key it had just named as unread when git quotes its path.

## 2. Root cause

The function that recognises these two kinds of file looked at the new side of the diff alone, and at a path
only as git spells it. A pathspec can hold `*.pem`, but not "has a sibling" or "is large", so `odd()` decides
them from a list of changed files:

- the list left deleted files out, and the `.pub` names came from the index and the head, never the base;
- `moved()`, which checks the old path of a rename, asked only about the names of the table;
- the size and the extension were taken from the quoted name, `"d\"x.csv"`, which ends in a quote and names no
  file;
- the list was made without the pathspec and the diff with it, so for `deploy` renamed to `deploy.pem` the list
  held a rename and the diff a deletion of `deploy`, printed whole.

Location at `a18dc44`: `plugins/atk/shared/secret-scan.sh:107-122` and `:136`; for `tree`, `:184`.

## 3. Evidence

A red test: the block added to the secret scan check of `tests/verify.sh`, run on the scan of `a18dc44` with
each assertion printed instead of stopping at the first, and on a base branch still checked out:

```
RED   a key deleted with its .pub | --worktree printed, --worktree unnamed, --cached printed, --cached unnamed, base...head printed, ...
RED   a key deleted beside its .pub | --worktree printed, --worktree unnamed, --cached printed, ...
RED   a key edited, its .pub removed | --cached printed, --cached unnamed, staged unnamed, commit unnamed
RED   a key renamed and edited, its .pub left | --worktree printed, ... staged unnamed, commit unnamed, base...head printed, ...
RED   a key renamed to a name the pathspec leaves out | --worktree printed, ... staged unnamed, commit unnamed, ...
RED   a key renamed to such a name and to a third path | (added after the first review, `S1`; red on the old scan too)
RED   a key copied | --worktree printed, ... staged unnamed, commit unnamed, base...head printed, ...
RED   a dump deleted | --worktree printed, --worktree unnamed, --cached printed, ...
RED   a dump cut short | --worktree printed, --worktree unnamed, --cached printed, ...
RED   a dump renamed and edited | --worktree printed, ... staged unnamed, commit unnamed, ...
RED   a dump with a quoted path | --worktree printed, ... staged unnamed, commit unnamed, ...
RED   a key with a quoted path, its .pub ignored | --worktree printed, ... staged unnamed, commit unnamed, ...
tree red: True
```

One hypothesis, proved.

## 4. Why it surfaced now

Broken since it was written: `odd()` dates from `92e1a54` (#116, 2026-10-10). The review of #284 tried a
deleted key and a quoted dump for the first time.

## 4b. Recorded intent

Spec: #285, "Each case above has a check in `tests/verify.sh` that fails on the current scan and passes on the
fix" and "No mode loses a file it reports today". `shared/secret-scan.md`, Paths that are a finding on their
own: "Every row is left unread in every mode, the last two included, until the person has answered." The code
contradicted both. One recorded choice is kept: "Deleting one is not a hit", since untracking a leaked file is
the commit the team needs, holds for `staged` and `commit`; under `mask` #285 asks for deleted files to be
listed.

## 5. The change

In `plugins/atk/shared/secret-scan.sh`, `odd()` answers for one path and takes the trees to look in, and both
`names()` and `moved()` ask it. The `.pub` names come from the index and both ends of the change, `mask` lists
deleted files too and without pairing renames, `mask` alone weighs the old size of a dump, and a quoted path is
unquoted for its extension, its size and the disk. In `tree` a path is quoted once per file to be found in the
list. When git pairs a held-back old path with a third file, that file is held back and named. Nothing smaller
closes it: each part was removed in turn and a check failed. The rule for templates and the lists of names did
not change.

- Visible effects: a renamed or copied key or dump is now named in `staged` and `commit` too, and `mask` names a
  deleted file of the table, whose hunks were already left out. `staged` and `commit` still say nothing
  of a deletion.
- Tidy step, `/simplify` with four read-only agents: one helper for "`HEAD` or the empty tree" instead of two
  copies, the range set once, an inlined list, a test run once per file rather than per line, two lines of the
  check shortened. Not taken: reading the `.pub` names of a tree through a diff against the index, since each
  scan already walks the whole tree to detect copies.
- Documents: `shared/secret-scan.md`, three lines, 9,981 to 9,996 bytes under its ceiling of 10,000. Form: a
  false sentence corrected, "Deleting one is not a hit" is now "a hit under `mask` alone". The two sections
  `atkx` copies did not change.
- `S1` of the review: code, no rule for an agent.

## 6. Verified

- `bash tests/verify.sh`, the gate of CI, whole, in an ordinary clone holding this change: exit 0, 116 `OK`.
  In this linked worktree it ends 115 to 1; the one is the measurement gate, which refuses a worktree.
- Each of the 12 new cases and the `tree` one is red on the scan of `a18dc44` and green now.
- Eight mutations of the scan, one per part of the fix, each turn the check red.
- The reproduction of section 1, 21 cases in 8 forms, on dash, `bash` and `bash --posix`: no leak, the same
  output on all three. The check also passes with mawk as `awk`.
- No file lost: old and new scan on 60, then 40, random repositories with odd names, every mode: every path the
  old one named, the new one names. The review did the same on 48 of its own.
- By hand: two merge bases, a range that does not resolve (exit 2, nothing printed), a repository with no commit.

## 6b. Reviewed

- Round 1, `docs/derived/reviews/secret-scan-reads-one-side-261228-1305.md`: 0 `BLOCKING`, 2 `SHOULD FIX`,
  2 `NIT`. `S1`, a deleted key printed under a third file git pairs it with: fixed. `S2`, an edit missed by
  `--worktree` within a second of the last index write: carried forward, another cause and older, section 9.
  `N1`, `N2`: left.
- Round 2, `docs/derived/reviews/secret-scan-reads-one-side-261228-1312.md`, the lines fixed for `S1` and what
  they reach, all nine rounds: 0 `BLOCKING`, 2 `SHOULD FIX`, 3 `NIT`. `S1` closed. `S3`, a key moved onto a path
  already tracked, is printed as before: carried forward, git reports no rename there, section 9. `N3`: left.
- `atk:verify`: Lam Ngoc Khuong was asked and answered no; not run. This repository starts nothing, and section 6
  already ran the script itself.

## 6c. Before and after

The scan is a command, so the pair is its output, `mask --cached`, synthetic values, no stack involved.

| Case | Input | Before | After |
|------|-------|--------|-------|
| C1 | `d` and `d.pub` deleted | key printed, nothing named, exit 0 | key held back and named, exit 1 |
| C2 | `m".csv` of 1.1 MB added | rows printed, nothing named, exit 0 | rows held back, file named, exit 1 |
| C3, control | an ordinary file edited | printed, exit 0 | printed, exit 0 |

```
C1 before: cached  exit 0  LEAK   not named
C1 after:  cached  exit 1  clean  d: a file beside a .pub of the same name
C2 before: cached  exit 0  LEAK   not named
C2 after:  cached  exit 1  clean  "m\".csv": a .sql or .csv over a megabyte, ask whether it holds real data
C3 before: cached  exit 0  clean  not named
C3 after:  cached  exit 0  clean  not named
```

Form proposed and produced: text. No media.

## 7. Not verified

- busybox `sh`, macOS `sh` with BSD `sed` and `awk`, and Git for Windows: none is on this machine.
- The time the scan takes on a very large repository was not measured. It now lists the tree of the old side.

## 8. Blast radius

Searched `secret-scan` in `plugins/`, `tests/` and `CLAUDE.md`.

- `tests/verify.sh`, `tests/bench/check-guard.mjs`: exercised, both read the scan or its document.
- `plugins/atk/skills/security/scripts/lib/secret-shapes.mjs`: exercised, its lists and reasons still match.
- Every other file, some 50 skills, references and shared files that call the scan or cite its document: the
  modes, their arguments and their exit codes did not change. Found by search, not each exercised; `atk:review`
  and `atk:git` ran `mask` and `staged` in this run.

## 9. Left for later

The first three have an issue each, since each has a cause of its own; #287 is the one most worth fixing. All three
were reproduced again before the issues were written.

- #288, `S2` of the review, another cause and older than this change: `mask --worktree` copies the index with `cp`,
  which gives it a new time and defeats git's check for stale entries, so an edit of the same size made in the
  second of the last commit is left out of the diff, 6 of 6 tries. `plugins/atk/shared/secret-scan.sh:139`;
  with `cp -p` the edit is seen, 6 of 6.
- #287, `S3` of the review, older than this change: a key or a file of the table moved or copied onto a path that is
  already tracked is a modification to git, so `mask` prints its new content, less any line a shape matches, and
  `staged` says nothing. `moved()` in `plugins/atk/shared/secret-scan.sh`; comparing the blob of each modified file with
  those of the unread files of the old side would catch an exact move, not tried. `shared/secret-scan.md` does
  not list this limit, and has 4 bytes left under its ceiling.
- #289, `N3` of the review, new with this change: `/dev/null` is read as the path `ev/null`, so a diff that changes
  an unread file at exactly that path has every added file held back and named.
  `plugins/atk/shared/secret-scan.sh:214`.
- `tree` cannot know a key whose `.pub` was removed in an earlier commit, since it has one side only.
- The scan of a rename that rewrote over four fifths of the file, or of a copy edited before staging, stays a
  documented limit of `shared/secret-scan.md`, and now covers keys and dumps as it did the other rows.
- `tests/verify.sh`: the check of the gate before a trigger measurement fails in a linked git worktree, with
  the `no-seed` refusal of the runner itself, so the whole script is green only in an ordinary checkout.
