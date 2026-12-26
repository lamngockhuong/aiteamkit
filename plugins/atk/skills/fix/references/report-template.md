# Fix report template

Loaded by `atk:fix` in step 7. The reader is a reviewer who was not part of the investigation and
who has to decide whether to approve the change. Everything here exists so they can check a claim
rather than trust one.

## Front matter

The shared block from `shared/artifact-paths.md`, with the values this skill fills in:

```yaml
---
title: "Fix: <one line, the failure, not the change>"
status: IN REVIEW
owner: <the person who made the fix>
approver: <the reviewer, or "TBD (ask <person>)">
created: YYYY-MM-DD
updated: YYYY-MM-DD
ticket: <bug URL or id; for a defect or finding with no issue, <record path>#<ID>; or none>
---
```

`status` opens at `IN REVIEW`, never `APPROVED`. The approver is a person, taken from the Team
section of `.atk/profile.md` or asked for; when neither gives one, `TBD` naming who can assign a
reviewer, per `shared/team-roles.md`. Under `--investigate-only` the status is `DRAFT`, because
there is nothing to approve yet. A run the hypothesis ceiling stopped is `DRAFT` too: the work is
not finished, and a reader who sees `IN REVIEW` will assume it is. So is the draft step 6 writes
before its review: After the last round and sections 5 to 8 are still missing, and step 7 sets
`IN REVIEW` when it completes the file.

In this file a ceiling stop is a run the hypothesis ceiling ended with no change kept, or one that
stopped because slowness could not be measured, whose section 2 carries what was read in the code,
what is missing, and who was asked for it. Where a change for slowness was kept before the ceiling
or the intent check stopped the run, per `references/slow-symptom.md`, every section is written and
the status is `IN REVIEW`: the title and `In short` say the target was not met, with both numbers and
who has to look or answer, and section 2 gives the cause that was removed, then the hypotheses ruled
out.

The `<record path>#<ID>` form, several references, and a record that is not committed follow Front
matter in `shared/artifact-paths.md`.

## Several defects in one run

When the argument names more than one defect, they share one report, which becomes one pull request
body. Each defect gets an ID the report uses throughout, taken from its source where it has one, such
as `SF1` or `D2`, and sections 1 to 4b and section 8 are written once per defect, as a block headed by
that ID, so each cause is read against its own evidence. After the last round and sections 5 to 7
and 9 are shared, with every line naming the defect it concerns. `ticket` lists each reference. The
hypothesis count is per defect, and a defect the ceiling stopped keeps its block with what ruled its hypotheses
out.
`status` is `DRAFT` only when every defect was stopped; otherwise it is `IN REVIEW`, and the title
names the stopped defect so no reader takes the report for complete.

Under `--findings`, per `references/findings-mode.md`, the defects are the review findings answered
"fix", each under its review ID, and section 10 is added. A triage that fixed nothing still writes
the report, with `In short`, sections 9 and 10, and no change section, at `DRAFT`, since there is no
change to approve.

## In short

Before section 1, the summary from The opening summary in `shared/plain-writing.md`: the defect as the
case that showed it, the cause in words, what changed, and who has to approve or decide what. Under
`--investigate-only` it says the cause and that no file changed; after a ceiling stop, that no cause
was proven and who has to look. Where one report holds several defects, one summary covers them, a
sentence or two each. What the defect left outside the code is asked here, not ordered, as section 9
says.

Where section 6c holds a pair, one representative verbatim pair from it follows the sentences as a
code block, before and after: the reader who stops here sees what the system printed, not only the
run's account of it.

The prose of every section below follows the same file. Sections 1 and 3 keep their blocks verbatim,
and the words around those blocks are what the file governs.

## After the last round

**Skipped in the same three cases as section 5.**

Between In short and section 1, holding what The closing read in `shared/review-fix-loop.md` asks
of it.

## 1. Symptom as captured

The verbatim block from step 0: the error or failing assertion, the reproduction steps, expected
against actual, and the environment. Unedited, including the parts that turned out to be irrelevant.

Editing this section after the cause is known is the most tempting and most damaging change to the
report, because it converts a record of what was seen into a summary of what was concluded.

## 2. Root cause

One sentence naming the mechanism, then the location as `path:line`, then every other file in the
trace. The mechanism, not the symptom: "the list renders before the fetch resolves", not "the list
is empty".

When the ceiling in `references/investigate.md` stopped the run, this section carries what is known
instead: each of the three hypotheses in the order it was tried with the one line that ruled it out,
where the search went so it is not run again, and the name of the person who has to look. The
heading stays, because a reader scanning for the cause has to find out here that there is not one
yet.

## 3. Evidence

One of the three accepted forms from `references/investigate.md`, verbatim. A red test goes in with
its name and its failure output. A reproduction goes in with its command and its output. Quoted
lines go in with the check that shows they produce the behaviour.

After a ceiling stop there is no cause to evidence, and this section carries the checks that ruled
the three hypotheses out, with their output. Section 2 says what each one settled; this is what it
was settled with.

This section is never a summary of the evidence. It is the evidence.

## 4. Why it surfaced now

The commit that made it reachable, with hash and subject, or the sentence that it has been broken
since it was written and which path never exercised it.

## 4b. Recorded intent, and the conflict when there is one

It opens with the `Spec` line of the result block: the spec the bug was logged against, from step 1b
of the investigation, with the clause quoted, whom the run asked and what they answered, or why no
spec applies. Then
what step 6 found and which of its four cases it makes, or the sentence that nothing was found and
where it was searched.

When the decision conflict gate stopped the work, in either form, this section carries the four
parts the gate demands and the report goes no further: the decision with its source as `path:line`,
a test name, a commit, or an issue and its comment, and in the second form both decisions; the
concern raised now; the trade-off; and the two to four options, each with its cost. The report then
stops here and waits for the person who owns the decision, or for both owners in the second form,
unless a change for slowness was already kept, whose sections are still written.

When the records said nothing on a choice and the work stopped for their owner, this section carries
the question, the person it was put to, and whether they answered, and the report goes no further
until they do, with the same exception.

## 5. The change

**Skipped under `--investigate-only`, when the intent check stopped the work with no change kept, at the conflict gate
or waiting on the owner of a silent record, and after a ceiling stop.** There is no change to describe, and a section with a plan in it reads like
a change that was made.

What changed, in one paragraph, and why this is the smallest change that removes the cause. Where a
wider change was needed, what forced it.

Then one line for the tidy step per `shared/host-capabilities.md`: what the clean-up changed inside
those lines, or that it changed nothing, or that it was reverted and why, or that the harness has no
such capability. A reader comparing the diff against "the smallest change" needs to know which lines
came from the fix and which from the clean-up after it.

Then one line for the reference documents, per `shared/spec-docs.md`: which moved with the fix, or
that the fix changed no public contract, or that the document was right and the code is what
changed. A document the fix owed and did not move is not this line; it is in section 9.

Where the change is to a rule an agent follows, one line for the form it took, and here, one line
per review finding fixed in section 6b, naming its form and what `shared/review-fix-loop.md` asks a
fix of that kind to record.

## 6. Verified

**Skipped in the same three cases as section 5**, for the same reason.

Per layer: the command run, taken from `.atk/profile.md`, and what its result proves. Include the
re-run of the captured reproduction, showing it no longer reproduces.

For a defect of time, that re-run is the last measurement against the target, and What the report
shows in `references/slow-symptom.md` adds to sections 5, 6c and 7.

A pass is reported as what it covers, not as "tests pass".

## 6b. Reviewed

**Skipped in the same three cases as section 5.**

The rounds of `atk:review` that ran, the path of each review report, and per finding its severity
and what happened to it: fixed, carried forward with the reason, disputed with the person who answers,
escalated with the five points of The ceiling in `shared/review-fix-loop.md` and the person named,
or left as a `NIT`. Then one line for the closing read: its report path and counts by severity, apart
from the two rounds, or that there was nothing to read, or that it did not run and why; its findings
are listed like a round's, none of them fixed. Then, after a clean loop, the question of running `atk:verify`: what was asked, the answer and who gave it, and whether it ran.
Under `--no-review`, the one line `shared/review-fix-loop.md` asks for: the fix is
unreviewed, and who must review it before merge. Where `atk:orchestrate` ran the review after this
report was committed, it adds the `SHOULD FIX` findings carried forward below that line, a change
allowed after the commit.

## 6c. Before and after

**Mandatory wherever section 6 is written, and skipped in the same three cases as section 5.**

What the system did before the fix and what it does now, per `shared/before-after-evidence.md`: a
table with one row per fixed behaviour, its input, its output on the original code, its output on
the fix, in the same form on both sides, then the verbatim output of each case, before then after,
masked as that file says. At least one control, and the status of each response where there is one.

The form follows the defect:

| The defect shows as | Before | After |
|---------------------|--------|-------|
| Runtime output: a log line, a response, a screen | the baseline side of `atk:verify --baseline` when it ran, otherwise the runtime sample of step 0 in `references/investigate.md` | the same case on the fix |
| Time: a result that is right and too slow | the measurement of `references/slow-symptom.md` on the original code | the same measurement on the fix, with the target beside it |
| A build or type error | the compiler's output on the original code | its output on the fix |
| A defect seen only on a deployed environment | the report of `atk:verify --env` that reproduced it | `atk:verify --env --baseline <that report>` once the fix is deployed; until then the row says "fix not yet deployed" |
| Neither can be obtained | the reason, in the row | the reason, in the row |

A row with no runtime pair says why, "no local stack was running at step 0" or "the branch cannot be
triggered locally", and is never left out. Then one line for the form proposed and the one produced,
with the reason where they differ, and the path of any media at its ignored directory.

The red test of section 3 proves the cause to a reviewer who reads code; this section shows the
change to the person who asked for it. Neither replaces the other.

## 7. Not verified

What could not be checked, and why. An infrastructure change that only had its syntax validated
belongs here, as does a caller that has no test and was not exercised by hand.

A fix the closing read did not cover goes here, as The closing read in
`shared/review-fix-loop.md` says.

An empty section here is a strong claim. Write it only when every caller in the blast radius was
actually run, and say so in those words.

## 8. Blast radius

Every other caller of the changed code, as `path:line`, each marked exercised or not. This is the
list section 7 draws from, and the first thing a reviewer will check against the diff.

## 9. Left for later

Anything found during the investigation and deliberately not done: the second bug, the refactor the
file needs, the missing test elsewhere. One line each, with enough detail to become a ticket.

Step 5 of `shared/finalize-steps.md` offers these lines, the questions to a named person left out, and
the `SHOULD FIX` findings section 6b carries forward, as issues, and ends each line with the result it writes back.

A reference document the fix owed and could not move goes here as the one line
`shared/finalize-steps.md` asks for: what is stale, and who will fix it. Step 6 writes this section
before the review, so the review reads the skip as stated rather than as a missing document.

What the defect left outside the code goes here as a question, per step 7 of `SKILL.md`: who was
affected, by count or record ID and never by a person's name or contact, and by how much, then the named person and what they have to decide, `<person>: <question>`. Section 7 says which
other cases were not looked at. Neither tells anyone to carry a choice out.

An empty section is fine and common. A section used as a place to put work that this fix actually
needed is not.

## 10. Findings answered

Only under `--findings`. One row per finding of the review, in its order, the ones answered before
this run included:

| ID | Answer | Reason or place | Reply |
|----|--------|-----------------|-------|
| `S3` | `deferred` | waiting on <name> for <the question> | posted |

The answer is one of the four kinds of the table in `references/findings-mode.md`; the reply is
`posted`, `not posted` with why, or `none` for a local report with no pull request. A row answered
by someone other than the pull request's author names that person after the reason, as the reply
does, per Who answers in `references/findings-mode.md`. A `fixed` row names the commit and
points at its defect block above. A credential finding's row names no file, no line and no path,
per the credential finding of `skills/review/references/report-format.md`.
