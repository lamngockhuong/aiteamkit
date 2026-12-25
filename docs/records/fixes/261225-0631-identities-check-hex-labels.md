---
title: "Fix: a history scan check in tests/verify.sh fails by chance on unchanged content"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

# Fix: a history scan check in tests/verify.sh fails by chance on unchanged content

## In short

`bash tests/verify.sh` gave 107 `OK` lines and one failure, then 108 `OK` lines on the same content.
The failing check builds a git history, runs the history scan of `atk:security` on it, and searches
everything the scan prints for the names it must keep out. Three of those names were `db13`, `db05`
and `db06`, which are also valid hexadecimal, and the scan prints commit hashes, which change on every
run because they depend on the time. In about one run in ninety a hash held one of the three. The
sample hosts are now `dz13`, `dz05` and `dz06`, and no hash can hold a `z`. The scan itself was right
and did not change, and the check still searches the whole output. Lam Ngoc Khuong approves the fix.

```
before:  AssertionError: failed: a local part, a full host or a value reached the --identities output; ...
         "commit": "21192bf659e0699dbad3fe074817cdb13dbcbfb5"
after:   OK security history scan on the inputs of the closing review of #210, each named on failure, no local part, full host or value in any output
```

## After the last round

Nothing was fixed after a review, so there was nothing for a closing read.

## 1. Symptom as captured

As reported: the same content gave 107 `OK` lines and one failed check of the history scan, then 108
`OK` lines when run again. The failing block is the one holding `a local part, a full host or a value
reached the --identities output`.

Reproduced on `17b4279`, the block copied unchanged out of `tests/verify.sh` and run 600 times, each
time with `GIT_AUTHOR_DATE` and `GIT_COMMITTER_DATE` set to one second from 1798000001 to 1798000600,
so that a failure can be repeated:

```
    593 OK security history scan on the inputs of the closing review of #210, each named on failure, no local part, full host or value in any output
      7 AssertionError: failed: a local part, a full host or a value reached the --identities output; a local part, a full host or a value reached the output with an unborn HEAD; a local part, a full host or a value reached the output with HEAD unlisted
```

Expected: 600 `OK`. Environment: Linux (WSL2), Python 3, Node, no change in the working tree.

## 2. Root cause

`clean()` in the second `--identities` block of `tests/verify.sh` looks for each string of `full`
anywhere in the output, and three of those strings, `db13`, `db05` and `db06`, are made of hexadecimal
digits alone, so the 40-digit hash in a `commit` field can hold one by chance. The hashes change with
the time of the run, since the block sets no commit date.

The rest of the trace: `plugins/atk/skills/security/scripts/history-scan.mjs`, which prints `commit`
for each hit as its header documents, and is right to.

## 3. Evidence

A direct reproduction. The seven dates that failed were run again with one addition: print the line
around each string found. Each date failed again, and every match, for all seven, is in a `commit`
field:

```
1798000028  db06 in "commit": "c5f989c801d2fea2d83c4ed63743c5afdfdb06d8"
1798000125  db06 in "commit": "a75847a54a0f347d6a4b8db06da09cbf596805da"
1798000126  db13 in "commit": "21192bf659e0699dbad3fe074817cdb13dbcbfb5"
1798000241  db06 in "commit": "156e50b0db0654cafc30431dda01184d7fc83d8c"
1798000357  db06 in "commit": "2f135ac5929755d1fda19f41fdfdb06f15a2409d"
1798000366  db06 in "commit": "a773b311a5c93bc80d71db06d3ed46363291ad9c"
1798000438  db05 in "commit": "db0557ba6182ee6bf004ef87f555d2582741aece"
```

## 4. Why it surfaced now

Broken since it was written, in `bb7a8d7`, "fix: close what the closing read of atk:security
--delivery left, and pyName's - beside . or _ (#212)". At 7 failures in 600 runs, most runs pass.

## 4b. Recorded intent

Spec: none applies to a test's sample names. The intent is the comment above the block, "no local
part, full host or value reaches either stream of any run", and the fix keeps it. The three labels are
searched bare, rather than as full hosts, so that a host whose domain was removed and whose label was
left is still caught; no record says so, but the test below shows it, and the fix keeps that too.

## 5. The change

In `tests/verify.sh`, the second `--identities` block: the labels `db13`, `db05` and `db06` of the
sample hosts became `dz13`, `dz05` and `dz06`, where the hosts are built, in `full`, and in the check
that a tag's name is printed redacted. Two lines of the comment above the block say why a bare label
needs a letter that is no hex digit. The strings keep their length, no field of the output is left
out of the search, and no script of `atk:security` changed. Skipping the `commit` field instead would
have made the check blind to a name printed there.

Tidy step: read by hand rather than with the harness's clean-up capability, since the change is six
replaced values and a comment; nothing to tidy.

Reference documents: the fix changed no public contract.

## 6. Verified

- The captured reproduction, the same 600 commit dates on the fixed block: 600 `OK`, no failure. The
  seven dates that failed before pass.
- The check still fails on a leak. On scratch copies of the scan, one change each, the fixed block
  failed every time, and the block as it was before failed on the first six too:

| What the changed scan prints | Caught by the leak search |
|------------------------------|---------------------------|
| ref names, tag names in `from`, or paths, unredacted (three copies) | yes |
| the full value of every email and host | yes |
| the line a hit was found on | yes |
| ref names with the domain removed and the label left | yes |
| the part of an email before `@`, alone | yes: `zzquotelocal`, `zzsiplocal`, `zzemlocal`, `zzjsonlocal` |
| a full host, alone | yes: 17 strings, `dz13`, `dz05` and `dz06` among them |
| the line of a secret, alone | yes: two of the planted tokens and the hosts beside them |
| the path of a host with its domain removed | yes: `dz05`, `dz06` and nothing else |
| the tag's name with its domain removed | yes: `dz13` and nothing else |

- The other strings searched for: of the 37 in this `full`, only these three were made of hexadecimal
  digits alone; the addresses hold dots. The first `--identities` block has none. Elsewhere in the
  file, `abcdef123` in the secret scan block is hexadecimal, but the only hashes in that output are of
  fixed content, so its result does not vary.
- `bash tests/verify.sh`, the command the required `verify` job runs, on an ordinary clone of
  `17b4279` with this change and a `TMPDIR` of its own: exit 0, 108 lines, every one starting with `OK`.

## 6b. Reviewed

One round of `atk:review`, in an agent given no conversation: 0 `BLOCKING`, 0 `SHOULD FIX`, 1 `NIT`.
Its report is a local file, `docs/derived/reviews/fix-flaky-identities-check-261225-0639.md`, not
committed.

- `N1`, `NIT`, left: only a comment stops a later edit from adding another label made of hexadecimal
  digits; an assertion on `full` would.

No closing read ran, since there was nothing to read. `atk:verify` was not offered: the repository
starts no application, and `tests/verify.sh` stands in for it per `.atk/profile.md`.

## 6c. Before and after

| Case | Before | After |
|------|--------|-------|
| 600 commit dates, 1798000001 to 1798000600 | 593 pass, 7 fail | 600 pass |
| Commit date 1798000126 | fails | passes |
| Control: the scan prints ref names with the domain removed and the label left | fails | fails |

Commit date 1798000126, before:

```
AssertionError: failed: a local part, a full host or a value reached the --identities output; a local part, a full host or a value reached the output with an unborn HEAD; a local part, a full host or a value reached the output with HEAD unlisted
```

After:

```
OK security history scan on the inputs of the closing review of #210, each named on failure, no local part, full host or value in any output
```

## 7. Not verified

Windows and macOS: every run here was on Linux.

## 8. Blast radius

`full` and `clean()` are local to the one block. Every use of the three labels is in it, and each was
exercised by the runs above.

## 9. Left for later

Nothing.
