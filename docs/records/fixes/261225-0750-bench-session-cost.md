---
title: "Fix: the benchmark counts a resumed session's spend several times, and its sessions have no clock"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

# Fix: the benchmark counts a resumed session's spend several times, and its sessions have no clock

Three defects of `tests/bench/`, found in one paid run of 2026-12-25: `D1`, the cost; `D2`, the
missing clock; `D3`, the message of the trace check.

## In short

The benchmark reported 6.32 USD for a step that had cost 1.79 USD, and stopped it for passing its budget of
6 USD. Claude Code reports the running total of a resumed session, and the runner added those totals up. Each
call now counts only what it added, so the step, the run, the totals, both caps and the progress lines are
right, and a dry run ignores results kept with the old figures. Sessions of both arms may now run the one
`date` command the kit's file names need, and a trace whose name is wrong is told apart from a trace that
is missing. Lam Ngoc Khuong approves the fix.

```
before:  step of four calls:   1.03 + 1.74 + 1.77 + 1.79 = 6.33 USD
after:   step of four calls:   1.03 + 0.71 + 0.03 + 0.02 = 1.79 USD
```

## After the last round

Nothing in the code under test changed after the second review call, so there was no closing read. The
branch was then rebased onto `c874aea`, which prints a run's progress. Three things came of it that no review
round read: the merge of the header of `check-chain.mjs`, the merge of the two summary rows, and the stand-in
of the progress checks, which now reports running totals while the figures it is held to stay as they were.

## 1. Symptom as captured

From the results of that run, kept on the maintainer's machine under `docs/derived/bench/` and read
only. Claude Code 2.1.358, model sonnet, 18 runs.

**D1.** The third step of `chain-intake-to-implement`, kit arm:

```
step 3 (implement): the step spent 6.32 USD, over its budget of 6 USD
```

`total_cost_usd` of its four calls, one session: 1.0269, 1.7428, 1.7662, 1.7861. Expected: 1.79 USD
spent, under the budget. Over the 18 runs the sessions were reported at 24.38 USD; the last total of
each session adds up to 10.02 USD.

**D2.** Every session that asked for the time, in both arms, used one command and was refused:

```
The bench refused this command: date is not a command the bench allows.
```

Most then named their files `261225-0000-<slug>.md`; two left the time out.

**D3.** Those two, `intake-meeting-note` and `security-planted-defects`, failed with
`no trace under docs/derived/traces/intake/` and the same for `security/`, while
`261225-gift-cards.md` and `261225-review-target.md` were there, each with its two header lines.

## 2. Root cause

**D1.** `total_cost_usd` is the running total of the session, the calls it resumes included, and the
runner added it up as if each figure were the call's own. `readStream` in
`tests/bench/lib/session.mjs#readStream` took the last total of a call, and `say` in
`tests/bench/run.mjs#runOne` added it to the step, the run and, through them, the totals, the step
budget and `--max-cost-usd`. Hypotheses used: 1 of 3, proved.

**D2.** `tests/bench/lib/bash-guard.mjs#SHAPES` holds no form of `date`, and no arm was granted one,
while `plugins/atk/shared/artifact-paths.md`, Naming, tells a skill to take a file's date and time
from `date +%y%m%d-%H%M`. Hypotheses used: 1 of 3, proved.

**D3.** `tests/bench/lib/checks.mjs#traceCheck` filtered the directory by the full name pattern first
and read an empty result as an empty directory. Hypotheses used: 1 of 3, proved.

## 3. Evidence

**D1.** The documentation, <https://code.claude.com/docs/en/agent-sdk/cost-tracking.md>, Accumulate
costs across multiple calls, read 2026-12-25: "Each result already includes the session's earlier
spend. Read the latest result for the session total; summing results double-counts the restored
spend." In all 18 transcripts the difference between two totals equals the `costUSD` sum of
`model_usage_since_last_result`, to four decimals. A stand-in for `claude` that reports totals of the
same shape gives, on the code before the fix:

```
FAIL a step is held to what it spent, with the usage of each result
  got "step 3 (implement): the step spent 6.33 USD, over its budget of 6 USD"
FAIL --max-cost-usd counts what the runs spent
FAIL a turn that failed is in the cost of its step and its run
```

**D2 and D3**, the same way:

```
FAIL no kind: date +%y%m%d-%H%M
  got      "date is not a command the bench allows"
FAIL a trace named without its time fails, and is named
  got {"type":"trace", ... "status":"fail","detail":"no trace under docs/derived/traces/intake/"}
```

In all, 30 checks of `check-chain.mjs` and 8 of `check-guard.mjs` are red on `main` at `c874aea`, the code
before the fix.

## 4. Why it surfaced now

All three have been there since the benchmark was written in November 2026. Claude Code restores a session's total on
a headless resume since 2.1.277, which is older than the benchmark, so no later upgrade caused it. This
was the first full run of every scenario whose costs were compared call by call.

## 4b. Recorded intent, and the conflict when there is one

**Spec**: `docs/records/design/261105-0300-atk-benchmark.md`, Repetition and reporting: "**Cost**:
`total_cost_usd` and turns from `claude -p`'s JSON output, and wall time." The field stays the source;
what the design does not say is that it is a running total. The comment beside `budgetUsd` in
`cli.mjs` says a budget is per turn and `stepBudgetUsd` is "summed over its turns", which the fix now
does. `check-guard.mjs` held a case expecting `date` to be refused; it came with #187 as an example of
a refusal's wording, and no record gives a reason to keep a session from the time. No conflict.

## 5. The change

- **`lib/cost.mjs`**, new, `D1`: a result event costs the `costUSD` sum of its `model_usage_since_last_result`,
  or, without that field, the difference from the last total of the same session. A new session starts from
  zero. Before Claude Code 2.1.277 a resumed call started its total at zero, so there each call counts whole.
- **`lib/session.mjs`**, `D1`: a call's cost and turns are summed over its result events, a failed one included. A
  call stopped at the timeout, one with no result, and a crash that reports zero are marked, and the report
  says the session cost is then a floor.
- **How an older result is recognised**: `results.json` now carries `costBasis: "per call"`. One without it was
  kept with the old figures: `--dry-run` passes over it and uses the step budgets until a newer result
  exists, and its report says the cost may be counted more than once. No old file is changed.
- **`lib/bash-guard.mjs`**, `D2`: one form of `date`, `+%y%m%d-%H%M`, granted to both arms alike. It is the only one
  a session asked for, 13 times in that run. Any other form, `-s` and `-f` included, stays refused.
- **`lib/checks.mjs`**, `D3`: a trace whose name is wrong still fails, with a message that names it.
- `run.mjs` changes in five lines.

Two answers the request asked for. **`num_turns` is not a running total**: the calls of the step above report
55, 31, 1 and 1. The documentation gives it per result event, so the events of one call are summed.
**`--max-budget-usd` counts the call's own spend**, not what `--resume` restores, by the documentation; the
step budget is what bounds a session.

- Tidy step: the host's clean-up capability ran over the change. It moved the totals out of `run.mjs`, kept a run
  with unreported spend from standing for a whole one in the estimate, and removed repeated runs from the
  checks.
- Reference documents: no public contract changed. Both `codebase-summary.md` files describe the new behaviour.

## 6. Verified

- **The captured reproduction**: a stand-in chain of the same figures ends `ok` at 1.79 USD for the step and 2.83
  for the run, with and without the usage field.
- **The real transcripts**, read and not changed: the 18 runs come to 10.02 USD by either way of counting, and
  their turns are as recorded.
- **Progress lines**: with a stand-in that reports running totals, each turn, each run and the closing total give the
  real spend. On `main` the same check reads 0.77 USD where 0.52 was spent, and 3.91 in all for 2.41.
- **`check-chain.mjs`, `check-guard.mjs`, `check-matcher.mjs`**: every line `OK`. The runner's stand-in is the only
  `claude` on its `PATH`, so no check can start a real session.
- **The repository's checks**, `bash tests/verify.sh` on an ordinary clone holding the change: exit 0, 108 lines,
  every one starting with `OK`. This is the command the required CI job `verify` runs.

No paid session was started.

## 6b. Reviewed

Two rounds of `atk:review`, one reviewer agent each; their reports of 2026-12-25 are local files, not
committed. Round 1: 0 `BLOCKING`, 2 `SHOULD FIX`, 1 `NIT`. Round 2: 0, 0 and 2.

- `S1`, fixed in the narrow form: the summaries claimed unreported spend is always told, which is not so for a
  helper or judge call. The text is corrected and the gap is in section 9.
- `S2`, fixed: two of the three ways a call loses its cost had no check. Each now has one.
- `N1`, `NIT`, left, in section 9.
- `N2`, a count in section 3 of this report, corrected with the rebase.

`atk:verify` was not offered and did not run: the profile names no application to start, and the request said
how to verify.

## 6c. Before and after

| Case | Input | Before | After |
|------|-------|--------|-------|
| `D1` | four calls of one session, totals 1.03, 1.74, 1.77, 1.79 | 6.33 USD | 1.79 USD |
| `D1`, control | one call, total 0.49 | 0.49 USD | the same |
| `D2` | `date +%y%m%d-%H%M` | refused | allowed |
| `D2`, control | `date +%y%m%d-%H%M -r README.md` | refused | refused, with another reason |
| `D3` | a trace named `261225-gift-cards.md` | `no trace under ...` | `trace named wrong ...` |
| `D3`, control | no trace at all | `no trace under ...` | the same |

```
before:
step of four calls:   1.03 + 1.74 + 1.77 + 1.79 = 6.33 USD
step of one call:     0.49 USD
date +%y%m%d-%H%M                 date is not a command the bench allows
date +%y%m%d-%H%M -r README.md    date is not a command the bench allows
261225-gift-cards.md              no trace under docs/derived/traces/intake/
after:
step of four calls:   1.03 + 0.71 + 0.03 + 0.02 = 1.79 USD
step of one call:     0.49 USD
date +%y%m%d-%H%M                 allowed
date +%y%m%d-%H%M -r README.md    that form of date is not allowed
261225-gift-cards.md              trace named wrong, not <YYMMDD-HHMM>-<slug>.md: 261225-gift-cards.md under docs/derived/traces/intake/
```

Form proposed and produced: text, since the defects show in a command's output.

## 7. Not verified

- That a real session uses the clock it is now given: this needs a paid run.
- A real call with several result events: no kept transcript holds one, so its cost and its `num_turns` rest on
  the documentation and on made-up data.
- `--max-budget-usd` under `--resume`: by the documentation alone, since no session of that run came near its cap.
- A Claude Code that leaves out `model_usage_since_last_result`, and one older than 2.1.277: with made-up data
  only. The field itself is not documented.

## 8. Blast radius

`readStream` is called by `turn` and by `check-guard.mjs`; `turn` by `runOne` in `run.mjs`, whose cost feeds the step
budget, `--max-cost-usd`, the totals, the report and the progress lines. All are exercised. `helper` keeps
its own reading of the cost, right as it was, since it never resumes a session. `traceCheck` is reached
through `gateChecks`, by a run and by `--recheck`; only the first is exercised for the new message.

## 9. Left for later

- `N1`: a call that succeeds and then dies before saving its total makes the next one read too high, when the usage
  field is missing too.
- A helper or judge call that ends without reporting its cost is still counted as free, with no note;
  each may spend up to 0.5 USD. The codebase summaries say so. Counting it needs the figure passed
  through `responder.mjs`, `judge.mjs` and three places of `run.mjs`, which another change is editing.
- A call that ends with no result, a timeout among them, reports no cost, and Claude Code documents no way
  to recover it. The run counts it and the report calls the session cost a floor; `--max-cost-usd` does
  not add a guess for it.
- `--recheck` writes the old, too high costs of an older result into its report again, with a line that
  says so. Working them out again from the kept transcripts would be a feature of its own.
