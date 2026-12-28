# Review report format

Loaded by `atk:review` at step 6, when the ranked list becomes a file. `atk:qa --review` and
`atk:intake --review` follow three of its rules for their own reports, the empty-section `None.`, the English severity names and
prefixes, and no score, plus how identifiers carry from one review to the next; a change to any of
those changes those reports too. It holds the **shape** of that
file. What has to be in it is settled elsewhere and not repeated here: step 6 of `SKILL.md` for what
a comment carries, `references/review-rounds.md` under *What the report adds* for the band, the
rounds and the `[k/N]` tags, and `shared/artifact-paths.md` for the path and the front matter block.

The shape is here because prose swallows structure. A report written free-hand reads well and cannot
be quoted from: nobody can name one finding out loud, nobody can check the round count against the
band, and the next reviewer re-derives what this one already verified.

## Finding identifiers

Every finding carries an ID: **`B`** for `BLOCKING`, **`S`** for `SHOULD FIX`, **`N`** for `NIT`,
numbered from 1 **within its own severity**. `B1`, `B2`, `S1`, `N1`. Never one sequence running
across the three, which would make `5` mean nothing until the reader has found it.

The ID is the only part of a review that survives being spoken. "Please fix `B1` and `S2`" works in a
stand-up, in a chat thread and in a pull request comment; "the fifth one" needs the file open.

**An ID carries across runs on the same target.** Before writing, read the newest earlier report on
the same target, per `## Output` of `SKILL.md`: the newest named after that target followed by
`YYMMDD-HHMM` or `YYMMDD` and `.md`, whose title line names the same target, since a name carrying
the minute means a re-review never lands on the earlier path. A second review of the same pull
request is what the identifier was built for, and an author who was asked to fix `B1` has to find
`B1` in the new report too. A finding still present keeps its number. A new one takes the next
number above the highest that report used, never one left free by a finding since fixed. A range, a
branch, a commit and a pull request are each a target of its own, as the report's name spells it:
a review of one carries no identifier from a report on another.

**How a target becomes a name.** A pull request is named by its number, and a commit by its short
hash, however it was given. A branch, each end of a range, and the paths are made a slug first: every character other than a letter, a digit, `.`,
`_` and `-` becomes `-`, and a range joins its two ends with `--`. The branch
`fix/orchestrate-trial-gaps` is named `fix-orchestrate-trial-gaps-<YYMMDD-HHMM>.md`, and the range
`main...feat/15-export` is `main--feat-15-export-<YYMMDD-HHMM>.md`, so no target writes outside
`docs/derived/reviews/`. Two targets that make the same slug are told apart by the title line, which
the read above already checks. A report written before this rule, under the target's literal path,
`docs/derived/reviews/fix/orchestrate-trial-gaps-<YYMMDD-HHMM>.md` for that branch, is read as an
earlier report too, where its title line names the same target.

**On a pull request, the thread is an earlier report too.** The earlier review may have run on
another machine, so its file is not here while its identifiers are on the thread. Read the reviews,
the comments and the inline comments of the pull request together, with the commands in
`shared/ticket-adapters.md`: a summary posted as a review is not among the comments. The earlier
summary is the newest that opens with `atk:review`, per *Under `--comment`*, and its collapsed list
holds every identifier that run issued. A summary posted before that opening existed is found by what
it carries instead: counts per severity beside IDs shaped `B1`, `S1` or `N1`, with the inline
comments of the same review, which open with their IDs, supplying any it did not list. Where a file
and the thread both exist, each severity continues above the highest number either one used. Where
the two gave one ID to different findings, the thread's stands, since it is the one the author has
seen, and the finding from the file takes the next free number and names the old one, as
`(was S1)` does below. Where there is neither, because no review was written or posted, numbering
starts at 1 and
`## What this was reviewed against` says so, so nobody reads a fresh `B1` as the old one.

**What the author answered is read with it.** The same read takes the author's replies: those inside
each inline comment's thread, which come back with the inline comments, and any comment or review
body of the author's that names a finding by its ID. Each answer is one of four: fixed, deferred to
a place it names, declined with a reason, or disputed. A reply that says it answers for the
author, `(answered for the author by <name>)` as `atk:fix --findings` writes one, is read the same
way, and the `Author` line names who answered. Where one finding was answered twice, the newer
answer is read. A reply the run cannot tie to one finding
becomes an open question to its author rather than a guess. The answer goes into the finding's
`Author` line, and what the posted review does with it is under *Under `--comment`*. A ruling on a
disputed finding by the person who holds the call per `## Roles` of `SKILL.md` is read the same
way, goes into the same line, and closes or keeps the finding as that person said. It counts only
when its writer is matched to that person in the Team section of `.atk/profile.md`, as rule 2 of
`shared/team-roles.md` matches an approver; a writer the run cannot match is an open question to
that person, not a ruling.

**Severity wins over continuity when the two collide.** A finding that was `S3` and comes back
`BLOCKING` takes a `B` number and names the old one in its title: `### B2. ... (was S3)`. The
prefix has to match the section the finding sits in, and the old number is retired rather than
reissued. Decide the severity, then number.

## A finding

```markdown
### B1. Short title naming the problem, not the file

- **File:** `path/to/file.ts:32-40`, `path/to/other.ts:118`
- **Rule:** `CONV-004` - "the rule, quoted exactly as the project wrote it"
- **Issue:** What goes wrong, and the input or state that triggers it.
- **Fix:** The concrete change, naming the function, file or pattern to use; on a rule written for
  an agent, opened by its form.
- **Decision:** Only where the fix reverses a recorded decision: `path:line`, and who made it.
- **Author:** Only where the author answered it on the thread: the answer, and why the finding is kept.
- **Raised by:** `[3/3 lines]` `[2/2 boundary]` `criteria`
```

Each label is a list item, and a label that runs onto a second line indents its continuation by two
spaces. Without the list, Markdown joins the consecutive lines into one paragraph, and a reader
previewing the report gets a wall of bold labels run together, which is the one thing the structure
exists to prevent.

- **Title.** The problem, in a phrase. Not the path, which is on the next line.
- **File.** Every location the finding touches, on one line. A finding spanning four files is one
  finding with four locations, never four bullets or four findings.
- **Rule.** The convention rule's ID and its text quoted verbatim, so the author can dispute the
  rule rather than the reviewer, per `shared/review-checklist.md`. Required on every finding the
  `rules` round raised, and absent from every other finding. A baseline item carries the words
  `baseline item` in place of an ID, because the project never recorded one. Where the finding is
  raised above the severity recorded against its rule, this line says why.
- **Issue.** What breaks and why it matters. `BLOCKING` names a failing input or a broken contract,
  per the definition of done.
- **Fix.** What to do. A finding with no suggestion is a complaint. On a rule written for an agent,
  the line opens with one of three forms, the first that removes the finding: **Correct**, where a
  sentence says something false and is rewritten; **Leave to the default**, where a sentence fills a
  state no rule covered by guessing what the rule would have said, and the default of rule 5 in
  `shared/team-roles.md` answers that state correctly: the sentence is removed, or not added. A
  state that is merely uncovered, with the default right for it, is no finding at all, per the
  `boundary` round. Where a false sentence is such a guess and the default is right for its state,
  **Leave to the default** comes before **Correct**: rewriting the guess opens new states, removing
  it opens none. This form, like the drop, applies only to a rule an `atk` run follows, per the
  `boundary` round; **Add a rule**, where that default would give a wrong answer in an ordinary
  case, or in any case whose consequence is one of the five of step 6 of `SKILL.md`, or, on an agent
  file rule 5 does not govern, where the state needs an answer the file does not give, and the line
  then names, in one more sentence, the states the new rule itself opens, so the fixer can weigh
  them.
- **Decision.** Only where the fix would reverse a decision the intent of step 1 records: in the
  plan, a design document, or an ADR. It names the decision with its source as a path and line, and
  the person who made it, and it goes between Fix and Raised by. The finding keeps the severity the
  rounds gave it, because a recorded decision says what was chosen, not that the consequence the
  round found is harmless. Reopening the decision is that person's call, per rule 3 of
  `shared/team-roles.md`, so the reviewer neither drops the finding nor lowers it because a decision
  exists, and a skill that called the review does not lower it either: it takes the finding to that
  person as it stands.
- **Author.** Only on a later review of a pull request, where the author answered this finding on
  the thread, per *What the author answered is read with it*. The answer in a phrase, `deferred to
  <where>`, `declined: <reason>` or `disputed: <reason>`, then the review's response in one
  sentence: why the finding is kept, and the one action that would close it. A finding the answer
  closed goes to `## Closed since the first review` instead. The answer changes no severity: a
  `SHOULD FIX` may wait for a follow-up the author agreed to, per the severity table in step 6 of
  `SKILL.md`, and a `BLOCKING` still blocks until the person who holds the call per `## Roles`
  decides.
- **Raised by.** The tags from `references/review-rounds.md`: `[k/N]` for a replicated round, the
  round name alone where it ran once, `sweep` for the closing pass. A `PLAUSIBLE` verdict is stated
  here with the one check that would settle it. `CONFIRMED` is the default and is not written out,
  because a word on every finding stops being read. A finding on a rule written for an agent adds
  `Reach: ordinary` or `Reach: edge`, per step 6 of `SKILL.md`, beside a `PLAUSIBLE` where both
  apply; a finding on code carries none. A report written before reach existed carries none either,
  which reads as not assessed, and a later review gives the finding one as it renumbers it.

**The one-row form, for `NIT` only.** Where the `NIT` section runs long, it may be a table rather than
a heading per finding. The row is shorter, not emptier: an author has to be able to act on it without
the argument, so every column is filled.

```markdown
| ID | File | Issue | Fix | Raised by |
|---|---|---|---|---|
| `N4` | `path/to/file.ts:88` | What goes wrong, in one clause | The change to make | `lines` |
| `N5` | `skills/x/SKILL.md:40` | A clause guesses at a state the default already answers | Leave to the default: remove the clause | `lines`, Reach: edge |
| `N6 (was S3)` | `skills/x/SKILL.md:72` | A state met only after midnight, not one of the five | Correct: the change to make | `boundary`, Reach: edge |
```

A finding renumbered into the `NIT` section keeps its old identifier in the ID cell, since the row
has no title to carry it, per Finding identifiers above.

A `NIT` quoting a convention rule keeps the heading form, because the rule has to be quoted verbatim.
`BLOCKING` and `SHOULD FIX` always keep it.

## The report

In this order. The order is fixed; the list is not closed. A run adds a section when it has
something to declare that none of these holds, and three cases recur: that the reviewer was also
the author, which `## Roles` of `SKILL.md` makes a thing to say out loud; a section a project's
`.atk/overrides/review.md` asks for; and, on a second pass, `## Closed since the first review` right
after `## What this was reviewed against`, one line per finding the fix or the author's answer
closed, with its identifier and what closed it, since a closed finding belongs in no severity section.

`## In short` opens the report, after the metadata table, per The opening summary in
`shared/plain-writing.md`: what the change does, the verdict the findings add up to with the
`BLOCKING` count, and what the author and the approver each have to do next. It is never empty, and
it is not one of the fixed headings: it is written in the team's working language. The prose of each
finding follows the same file, so a finding's failure is told as the case that fails before the line
it cites.

A section with nothing in it is dropped, except `## Cap` and the three severity sections, which are
written with `None.` instead. A review that found nothing blocking and a review that lost its
blocking section look identical otherwise, and the reader who most needs to tell them apart is the
approver.

**Language.** The headings and the labels are written in the team's working language, per rule 6 of
`shared/team-roles.md`. What something else matches on stays as spelled here whatever that language
is, per the same rule: the severity names `BLOCKING`, `SHOULD FIX` and `NIT`; the `B` / `S` / `N`
prefixes on the identifiers; the order of the sections; the `Convention gaps` heading, which
`atk:convention` looks up; and the `If this goes wrong` heading, which a later review looks up in
the report and on the thread. A comment posted under `--comment` and a
later review of the same target both find a finding by its identifier, so the identifier cannot be
translated.

```markdown
---
title: <one line>
status: IN REVIEW
owner: <the reviewer>
approver: <person, or "TBD (ask <person>)">
created: YYYY-MM-DD
updated: YYYY-MM-DD
ticket: <id or URL>
---

# Review: <PR, branch, commit, range or paths>

<the change in one line> · base `<ref>` @ `<sha>` · head `<sha>` · author <handle>

| | |
|---|---|
| Counted | 43 files, 1,349 lines |
| Changed | 45 files, 1,864 lines |
| Not counted | `apps/api/openapi.yaml`, `.../api-types.generated.ts`: generated, 515 lines, opened by `contract`, `exposure` and `callers` |

## In short
## What this was reviewed against
## What the change does well
## If this goes wrong
## BLOCKING
## SHOULD FIX
## NIT
## Cap
## Rounds
## Type check
## Verified and dropped
## Convention gaps
## Open questions
```

**The two counts.** Counted is changed minus what the repository regenerates. The same counted
numbers chose the band, so a reader comparing the header against the `## Rounds` section finds one
arithmetic rather than two. Where nothing was excluded, the `Not counted` row goes.

The row says `Not counted`, never `not read`: the exclusion takes a file out of two numbers and out
of nothing else, and `references/review-rounds.md` names the rounds that still open it. The cell
carries them, and the evidence that the file is generated, so a reader who disagrees with an
exclusion can see what it rested on instead of re-deriving it.

**What this was reviewed against.** The requirement and design from step 1, by identifier, the
ticket comments read among them by their dates, or the statement that neither exists and the review
ran against the pull request description alone. Where the description carries an acceptance list and
a recorded decision outranks it, per `references/review-rounds.md`, say which one `criteria`
measured. The conventions document resolved per `shared/review-checklist.md` belongs here too, by
path. Then the scope fields, on every report, a first review writing `whole`: the scope, who chose
it, and the newest review that read the whole change, by path, date and head, per Called again after
a fix in `references/review-rounds.md`.

**What the change does well.** One line at least. A review of only negatives teaches nothing about
what to repeat.

**If this goes wrong.** Two things the approver needs before the merge, on a review with no finding
as much as on one with ten. Exactly two list items, each one or two sentences citing `path:line`:

```markdown
- **Revert:** Not enough. `src/jobs/remind.ts:41` sends the mail, and one sent to the wrong person
  stays sent.
- **Who finds out:** The error goes only to a file, at `src/jobs/remind.ts:58`, that nothing in the
  repository reads. Whether anyone or anything outside it does is undetermined; <name> can answer.
```

- **Revert** says whether reverting the change is enough: it is; it needs a further step, named; or
  the earlier state cannot come back, and why: data overwritten or deleted, a message sent, a package
  published, a contract another party already uses.
- **Who finds out** says where a failure shows and who sees it, or that it fails with no sign at all.

A change that alters no behaviour at run time, documentation, comments or tests alone, gets one line
saying so in place of the two. A rule an agent follows is behaviour, not documentation. What the
repository cannot settle is said to be undetermined, with the name of the person who can answer, in
the item itself and not again under `## Open questions`; it is never guessed.

The section states facts for a decision that is the approver's: no risk level and no merge
recommendation, per No score below. It raises no finding and blocks nothing. Where the same thing is
a defect by the checklist or a round, it is a finding as it always was, and the item gives that
finding's ID instead of telling it again. Who writes it, from what, and what a later review does with
it are in `references/review-rounds.md`, under The two lines of If this goes wrong.

**Cap.** Nothing is cut from this file. The cap is on attention, not on the record: the session
summary, the inline comments and the visible part of a posted summary carry at most ten findings, or
twenty under `--strict`, cutting `NIT` first, then `SHOULD FIX`, and say how many are left out, at
what severity. `BLOCKING` is never cut, nor the line answering an author's reply; where `BLOCKING`
alone exceeds the cap, all of it is carried and the report says so, since that change is the Tech
Lead's call, not a quiet trimming decision. This section names, by identifier, the findings the cap
left out, so a reader knows those are not the whole review. `None.` when the cap cut nothing.

**Rounds.** The band and the count that put the change in it, on a second pass naming its scope,
on a pull request where the head was read from, per `shared/ticket-adapters.md`, the cost line with any model asked for under the `Review agent model`
line, then one row per round:

```markdown
Band **2**, `--parallel 3`: 1,349 counted lines across 43 counted files. 16 round runs in 13
agents, plus the sweep: 14, which is what the flag asks for, each asked to run on `<model>`.

| Round | Copies | Findings | Note |
|---|---|---|---|
| `lines` | 3 of 3 | 6 | |
| `boundary` | 2 of 3 | 4 | one copy held down by the memory cap |
| `removed` | 2 of 2 | 0 | empty |
| `contract` | 1 of 1 | 2 | shares an agent with `rules` and `tests` |
| `tests` | - | - | skipped: the diff changes no behaviour |
| `callers` | 0 of 2 | - | dead: dispatched twice, died twice; not run |
| sweep | - | 3 | not a round; first attempt died, re-run |
```

Below the table, where any finding or dropped candidate is on a rule written for an agent, one line
counts the findings by reach and the candidates step 5 dropped because the default of rule 5 handled
them, whichever round returned them:
`Reach: 4 ordinary, 9 edge (7 of them NIT). Dropped to the default: 6.` A fix loop reading two
reports in turn sees from it how the loop converged.

One row per round, and the three states of `references/review-rounds.md` are three different rows:
`skipped` names the condition that fired, `empty` means it ran and reported nothing, `dead` says so
and whether the re-run landed. The sweep is not a round and takes no copy count, because a `1` there
would read as the `[1/1]` that both files ban. `Findings` counts what that round contributed to the
merged list after deduplication, so the column will not add up to the number of
findings in the report, and is not meant to.

The line above the table carries the agent count as well as the band, because the numbers
`references/review-rounds.md` offers to be checked against are agents rather than round runs, and a
`Copies` column alone cannot produce them: a band-1 run is 9 round runs and the sweep in 1 agent, a
default run above the band is 9 round runs in 6 agents plus the sweep, 7 in total, `--parallel 2`
is 11 in 8 plus the sweep, 9, and `--parallel 3` is 16 in 13 plus the sweep, 14. Combined comparing
rounds are invisible in the per-round rows, so the count is stated rather than left to be added up,
and any deviation from it, a round re-run, a copy the machine held down, is named in the `Note`
column that caused it.

The same line carries what the run was told it would cost before it spawned anything, or that it
spawned nothing at all, and any deviation the machine forced: a cap that held the copies down, and a cap that held the run to one
round at a time instead of one round ahead, per `references/review-rounds.md`. A review that took
twice the wall clock for that reason is not a slow review, it is a review on a small machine, and
the two read identically without the line.

A table because those numbers exist to be checked against, and prose cannot be checked against
anything. A round that did not run, one that ran and returned
nothing, and one that died are three different rows and are never collapsed. Close the section with
the line that `[k/N]` counts copies of one model's work and is not agreement between people.

**Type check.** Its own section, not a line inside the preparation the agents shared. A reader
asking "does this compile" should not have to find out how the review was organised. The verdict, the
command or CI job that produced it, and pre-existing failures separated from introduced ones by
count and location.

**Verified and dropped.** What was refuted and on what line, type, guard or absent effect, so the
next reviewer does not pay for it twice. A candidate dropped because the default of rule 5 handles
its state is listed here too, with the state, so its count below the round table can be checked.

**Convention gaps.** Rules the review wanted and the project has not recorded, reported for
`atk:convention` and not applied as if agreed.

**Open questions.** Each one carrying the name of the person who can answer it, per rule 1 of
`shared/team-roles.md`, and the findings it bears on. "The team" is nobody.

## No score

The report carries no number out of ten, and no grade of any kind.
`skills/tailor/references/feedback.md` bans one in a feedback record because a score is the author
marking their own work, and the same holds here with one more reason: the reviewer is not the
approver. A score invites the approver to read the number instead of the findings, which moves a
decision they own into a line the reviewer wrote. Severity already carries everything a score would:
a `BLOCKING` finding blocks whatever the rest of the list says.

## Under `--comment`

The inline comment on a line opens with the finding's ID, so the thread on GitHub and the report say
the same name for the same thing. Inline comments go only to the findings within the cap, per Cap
above, and never to a finding the author already answered.

**A finding the author answered.** A comment that repeats it reads as a reviewer that never read the
answer. So the summary answers it visibly, above the `<details>` block, one line per answered
finding: its ID and its `Author` line, or for one the answer closed, what closed it. The cap never
cuts these lines, per Cap above. Where the review has something new against the answer, evidence
the answer did not meet or a claim in it the code does not bear out, it says so as a reply in the
finding's existing thread, the inline comment that opens with its ID, with the reply command in
`shared/ticket-adapters.md`, and never as a new comment on another line. Where the author answered
in a general comment rather than in that thread, the new evidence goes in the finding's visible line
instead.

**The reviewer decides on each answer before anything is posted.** The person running the review
is shown every finding the author answered, the answer with its reason and what the code at the
head reviewed shows, and picks one per finding: accept, which closes it into `## Closed since the
first review`; ask for evidence, which keeps it and replies in its thread asking for what would
close it; or keep, which keeps it with its `Author` line. Only what they pick is posted. Two kinds
of answer are not put to them as a choice. A ruling, per *What the author answered is read with
it*, already closed or kept the finding. An answer the head does not bear out, `fixed` with no fix
in the code reviewed, stays open as a fact, its `Author` line saying what the head shows, never as a
dispute. The band 1 reviewer agent reads no thread and no conversation, so the session hands it the
answers as a file, per `references/review-rounds.md`, and the choice is put to the person once the
agent's report is back.

**The summary is shown before the question.** The question whether to post comes second, never
first. Before it, the session sends a message of its own carrying the summary of `## Output` of
`SKILL.md`: the count at each severity, each `BLOCKING` finding in one line with its ID, on a
re-review a table of every earlier finding, its ID and whether it is closed, still open or answered
by the author, the report path, and the head commit reviewed. The choice on each answer above comes
after that message too. Then the question, which names that head by its short sha and the event the
review would carry: `Post this review of #88 @ 3f2c1ab as REQUEST_CHANGES?`. Putting the summary
inside the question instead is the failure this rule exists for: a dialog of a few words, with no
message above it, reads as if no review had run. In band 1 the reviewer agent returns that summary
and the calling session sends it; the agent asks nothing.

**The head is checked again before posting.** The person may answer hours after the review, and the
pull request may have moved by then. `scripts/post-review.mjs` reads the pull request's live head
under `--post` and sends nothing when it is not the `commit` of the spec, printing both. The session
then tells the person the head reviewed and the head now, says whether commits were added on top or
the history rewritten, which `git merge-base --is-ancestor <reviewed> <now>` settles once the new
head is fetched, and offers to review what changed first, the scope question of Called again after
a fix in `references/review-rounds.md`. It never rewrites the spec's `commit` to the new head to get
the old review through.

**An approval.** The event is `APPROVE` only when the person asked in this session for the pull
request to be approved, per `## Ticket` of `SKILL.md`, never on the yes to the post question alone,
and only when the verified list holds no open `BLOCKING` finding and the head check passes. Every
spec, an approval's or not, carries in `blocking` the count of `BLOCKING` findings the verified list
holds open, counted from the list and never from the inline comments: a credential finding and one
whose line sits outside the diff are in the summary alone and still count. The script is run with
`--approve`, and refuses `APPROVE` while `blocking` is above zero or any inline comment is a
`BLOCKING` finding, and refuses any spec whose `blocking` is below its `BLOCKING` comments. The summary opens as any other does, then says who asked for the approval, `Approved at the
request of <person>.`, and lists under `Follow-ups` every `SHOULD FIX` and `NIT` finding still open,
one line each with its ID, title and `file:line`, so approving does not read as the findings being
dropped. The same findings may still go inline within the cap.

**In the trace.** The choice above is one `gate answers` line and the question to post one
`gate post` line, per `shared/run-trace.md`, the second answered with the event, the number of
inline comments and the review id the script printed, or `refused`, or `head moved` with the two
heads. An approval's line names the person who asked for it. Both are written above `end`,
which moves below them. A `--comment` given in a later turn is the answer of the `gate post` line,
per `flags` in `shared/run-trace.md`.

The summary comment opens with `atk:review`, the target, the head commit it reviewed and the scope
it read, as `atk:review #88 @ 3f2c1ab, whole` or `atk:review #88 @ 3f2c1ab, delta since 1a2b3c4`,
so a later run can tell it from any other comment, knows what code its `file:line` citations point
at, and knows whether it read the whole change. It then carries the counts per severity and the
blocking titles with their IDs, then `If this goes wrong` as the report has it, visible, which the
cap neither counts nor cuts. Below them, in a `<details>` block the reader opens on purpose, it
lists every finding the review kept, one line each: the ID, the title, and the `file:line` it cites,
plus the failure in one sentence for a finding the cap kept off the thread. The same block lists
each open question with the person who must answer it, and the number of convention gaps, since the
report is not there to hold them. The cap is on attention, and a collapsed block costs none; what
the list buys is that a reader of the pull request reaches every finding and every question without
the report, and a later review finds every identifier this one issued.

The summary closes with one line for a reader who wants each finding explained in plain words,
`/atk:catchup <pr-url> --findings`, with the pull request's URL: the one pointer it carries, since
that line reads the thread and not the report.

A finding that is a credential in the change, whether the mask took the line out, the scan named
the file without reading it, a staged `.env.production` or an `env.bak` renamed from `.env`, or a
reviewer recognised a value the shapes missed, is the exception to both: no inline comment, and in
the summary its title says a credential was found without its `file:line`, its path or the shape,
and `If this goes wrong` gives its ID alone. The pull request is read by more people than can rotate
the value, and a location posted before it is rotated tells every one of them where to look. The
person who owns the value hears it from the reviewer directly.

The report keeps the location only while nobody else can read it. Before writing a credential
finding with its `file:line`, check whether the report's own path is ignored, with
`git check-ignore -q <report path>`. Where it is not, because the project commits `docs/derived/`,
the report gives the finding the same title without a location, there and in `If this goes wrong`,
and the run says in the session where the location was left out and why: a committed report puts it
in the branch's history before the value is rotated.

The summary never points at the report as the place the rest lives. The report sits in the
reviewer's working tree under `docs/derived/`, which `shared/artifact-paths.md` lets a project leave
untracked, and even a tracked copy reaches the pull request only if somebody commits it there. A
pointer to it is a link no reader of the thread can follow.
