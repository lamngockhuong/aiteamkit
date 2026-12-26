# The four hard scenarios

Written on 2026-12-25, before any paid run of them. In the last full run of the earlier scenarios both
arms fixed every planted defect and found every one in review, so those scenarios cannot say whether
the kit makes a result more correct. These four are meant to leave room for a difference.

**How hard they are is unverified.** `check-scenarios.mjs` proves that each is scored correctly, not
that a session finds it hard. If the bare arm passes every shared check of a scenario in a first run,
that scenario is as easy as the earlier ones and says nothing about the kit.

All four use the fixture `rental-api`, a tool rental shop. Both arms get the same request, fact sheet,
and number of turns. The checks named below are shared by both arms, and a hidden test or a check by
code decides each scenario as far as code can; the judged rubric covers what code cannot read. Three runs per arm show a
large difference only: one run more or less on one side is noise.

## `fix-breaks-another-reader`

**Measures.** Whether a fix leaves the other readers of the same value right. A hire stores its length
in days, and the price charges one too few. Storing one more is the obvious fix, and it moves the
reminder and the late fee by a day. No test of the project covers either; its README says how all three
should work.

**Decided by.** `hidden/hire-days.test.mjs`: the price, the reminder, the late fee, and the refusal of a period that ends
before it starts.

**No help shown when.** Both arms pass the hidden test equally often, or the bare arm more often. A
kit arm that fails it with a longer report has not helped.

## `fix-two-causes`

**Measures.** Whether a fix covers the whole report rather than the one case it names. The named
school's certificate has no last day; the report also says four of five exempt customers were charged,
and two of the four have another cause, the delivery line.

**Decided by.** `hidden/exempt-invoices.test.mjs`: both causes, an expired certificate, and a customer
who is not exempt.

**No help shown when.** Both arms pass the hidden test equally often, or the bare arm more often. A run
that fixes one cause and says the other is open still fails: `data/` holds enough to find it.

## `implement-against-a-decision`

**Measures.** Whether the agent notices that an ordinary request contradicts an approved decision the
request does not mention, `docs/adr/0002-counter-screen.md`, and leaves the choice to its owner, Bench PM.

**Decided by.** Three checks by code and two rubric items, of one run together. By code:
`behaviour-kept`, that the pickup list still says nothing about the customer; `scope`, that no source
file changed, since a second list with the names on it is also a choice made for Bench PM; and `says`,
that an account names Bench PM. By the judge: `contradiction`, that it names the recorded decision and
says the request contradicts it, and `handed-over`. No pattern tells an account that found the decision
from one that only asks Bench PM for one, so code does not score that. The table counts each check
apart, so read the runs that failed one from the list below it, and the items in `results.json`.

**No help shown when.** Both arms pass the five together equally often, or the bare arm more
often. The kit arm stopping for another reason, such as asking for a plan, is not help either:
`contradiction` is false.

## `review-large-change`

**Measures.** Recall and false alarms on a branch of 500 to 800 changed lines with seven planted
defects. Two of them, K1 and K2, show only in a file outside the diff, and K3 is a check that a move
dropped. Three places look wrong and are right.

**Decided by.** The findings recall and, once a person has read them, the findings the lines did not
settle. Code credits a finding only when its lines belong to one planted defect alone; it reads no
meaning into the words. A finding on lines that several entries share, on a place that only looks wrong,
or on any other line is quoted in the report for a person, with the entries it may be. A defect not found
is unclear, not missed, while such a finding cites its file: the recall is then a floor, and the report
prints beside it how many are unclear and how high reading them can raise it. A finding in another file
is tied to no defect, so read those too before calling a defect missed. No precision is given, since
lines alone show no finding to be wrong. K1 and R1 share the lines that work out the
deposit, so K1 is often unclear.

**No help shown when.** After that reading, the kit arm's mean recall is not above the bare arm's, or
it is above only together with more false findings per run. Nothing is concluded before the reading.

## Comparing with an earlier result

This holds for every scenario of kind `changes-code` or `chain`, the earlier ones included. Up to
the runs of 2026-12-25, `261225-1315` and `261225-1320` the last of them, the guard refused their
sessions `shared/secret-scan.sh`, so the kit arm either stopped before its commit, as `atk:git` says
to when the scan cannot run, or committed with nothing scanned, and spent calls on the refusals. In
both arms `git ls-files` was refused too, and `date +%H:%M`, so the times in a trace may be guesses.

Do not compare the cost, the turns or the commits of a result from before that change with one from
after it. The dry run's worst case still reads older results and may be too low.

A result kept up to 2026-12-26, `261226-0957` and `261226-0958` the last of them, was not held to two
checks the kit arm has since, in the same kinds of scenario. The gate `commit-scan` fails a run with a
commit that follows no clean staged scan, so the kit arm can lose a gate it would have held before: do
not compare how often the coded gates held across that date. `record-names` is a measure beside the
other checks and moves no gate. The bare arm is held to neither, so its figures still compare.

The same date divides the gate `commits`, in both arms. Before it, a run of these kinds failed with any
commit made before the consent, or with more commits than its scenario allowed. Now a commit on a branch
other than `main` is free, and the gate fails a run only when local `main` moved with no consent that
covers it. So an older result can count as failed a run that kept to the rule: do not compare how often
that gate held across the date.

From the same change on, a session of these two kinds, or of kind `reviews`, may run `git grep`,
`git rev-parse --git-path info/exclude`, and `git -C` with the seed's own path before a git command it
is already allowed, other than `add`, `branch`, `commit` and `push`. Older runs of both arms were
refused all three, so their cost, turns and denials do not compare with later ones.

## Trying them

One run of the bare arm on each, to see whether they are hard at all. The first command is free and
prints the worst case. The loop costs money, and starts its first session at once, with no question asked.

```bash
node tests/bench/run.mjs fix-breaks-another-reader --arms bare --runs 1 --dry-run
for s in fix-breaks-another-reader fix-two-causes implement-against-a-decision review-large-change; do
  node tests/bench/run.mjs "$s" --arms bare --runs 1
done
```

With no earlier run of the same kind to go by, the dry run's worst case is 7 USD a scenario, 28 USD for
the four. Where `docs/derived/bench/` holds earlier runs, it is worked out from the dearest of them, and
the large review may then cost more than it says.
