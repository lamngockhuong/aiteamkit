# Review rounds

Loaded by `atk:review` when it decides what to put over the change. It holds the list of rounds, how
many copies of a round run, how the calling agent drives them, and how what comes back becomes one
list.

The policy this file may not overrule is in `shared/host-capabilities.md`: same scope for everyone
inside a round, synthesis in the calling agent, a lone finding checked before it is reported, and no
number of passes turning a review into an approval.

## Why rounds, and why copies

One pass over a diff finds what that pass happens to look at. Run it again and it finds something
else, so the union of several passes catches materially more than any one of them. That observation
still holds, and `--parallel` is how a review buys it. What the runs of this kit showed is its price,
which is why the default does not pay it; the section on copies below gives the numbers.

What copies of one instruction cannot do is cover ground the instruction never pointed at. Give five
agents the same "read the diff and find every kind of defect" and they read the same part of it and
miss the same part of it. Removed lines are the clearest case: deleted code is not in the file for
anyone to read past, so a general instruction misses it systematically rather than at random. The
second failure is drift: an agent told to hold eight concerns at once stops holding the first ones by
the twentieth file.

So the work is cut twice. A **round** is one review job, and the rounds together cover what one
general instruction leaves out, and they run on every review. **Copies** are N identical runs of
that one job inside a round, run only when a person asks for them, and they are what the union of
passes still buys. Merging and vote counting happen inside a round, never across them.

## The nine rounds

They are not a second list living alongside step 4 of the skill. Step 4 names eight things to look
for. Six of them become one round each; item 2, correctness and regressions, becomes three, because
that is where defects hide and the three read different things; readability becomes none.

Each round says what it opens first, what makes it return nothing, and which of the eight baseline
items in `shared/review-checklist.md` it carries.

| Round | Step 4 item | Opens first | Skipped when | Baseline item it holds |
|---|---|---|---|---|
| `criteria` | 1 | The requirement and design from step 1 | Step 1 found neither a requirement nor a design | |
| `lines` | 2 | Each hunk, then the function around it | Never | |
| `removed` | 2 | The deleted lines alone | The diff deletes nothing | |
| `callers` | 2 | Call sites and callees of what changed | No signature, return type, raised error, exported name, or documented meaning of an exported symbol changed | Every caller of a changed signature or contract is updated |
| `boundary` | 3 | Inputs and states, not lines | Never | Error paths and edge cases are handled |
| `exposure` | 4 | The surfaces in and out: logs, responses, URLs, storage, migrations | The diff touches no input, output, storage, log, or schema | Input crossing a trust boundary is validated; a migration is reversible or says it is not |
| `tests` | 5 | The test tree | The diff changes no behavior | New or changed behavior has a test that fails without the change |
| `contract` | 6 | The six triggers in `shared/spec-docs.md` | None of the six fired | Public behavior change is reflected in the docs that describe it, and left true, per The sync obligation in `shared/spec-docs.md`; under `Contract: first`, see below |
| `rules` | 7 | The resolved conventions document, its checklist section | Never. There is no structural stop: see below | No secret, token, key, or credential in the diff; no debug statement, no commented-out code, no `TODO` without a ticket |

**Assigning a baseline item to a round.** An item goes to the round whose *method* is what finds it,
and stays in `rules` when no method beyond comparing the diff against a written rule is needed. Six
of the eight need a method of their own: knowing whether every caller was updated means going and
grepping for them, which reading the diff will never tell you. The other two, a debug statement left
behind and a credential literal in the diff, need nothing but the comparison, and the comparison is
what `rules` already does. Both are scans that read the same lines and answer yes or no, so neither
belongs to a round that has to go looking. Someone adding a ninth item applies the same test rather
than deriving it again. It is also why `rules` runs once: multiplying a mechanical scan buys
nothing.

**A repository with no running code.** `atk` is one, and so is any documentation, content, or
prompt project: what ships is Markdown that an agent reads. Four rounds name a code surface, and
each has one substitution, so the analogy stops being invented once per run:

| Round | What it opens where nothing runs |
|---|---|
| `exposure` | What the changed instructions cause to be written, sent, posted or published, and where that lands |
| `tests` | Whatever the repository can check without a person: its evals, its schemas, its verification commands. New behaviour none of them can catch is the finding |
| `contract` | The repository's own synchronisation rules, the ones naming which files must change together |
| `callers` | Every other file citing what changed: by section number, heading, flag, rule id, or count |

A round whose substitution finds nothing to open is skipped and names the substitution it looked
for, the same as any other skipped round.

**`boundary` on a rule written for an agent.** Prose an agent follows, a skill's `SKILL.md` or
`references/`, a shared file, a prompt, a project's agent instructions file, has states no sentence
reaches, and the round is where they surface. Two things keep it from turning each of them into a
new clause:

- **The default first.** On a rule an `atk` run follows, a skill's `SKILL.md` or `references/` or
  a shared file of the kit, a state no rule covers is a candidate only where the default of rule 5
  in `shared/team-roles.md` goes wrong for it: a run that cannot stop, an answer whose owner the run
  cannot name, a question that would leak a secret or a person's data. Where asking is safe and the
  person the default asks owns the answer, the round returns the candidate marked as handled by the
  default, and step 5 of `SKILL.md` drops it, lists it under `## Verified and dropped`, and counts it
  in `## Rounds`, per `references/report-format.md`. Any other agent file, a project's agent
  instructions file or a product's prompt, is followed by an agent that never reads rule 5, so a
  candidate on it is kept and ranked by reach.
- **Reach.** Each candidate that survives names its trigger and takes a reach, which step 6 of
  `SKILL.md` ranks by. `ordinary`: input or a state the users of whatever follows the rule meet in
  normal work, the kit's teams for a kit file and the project's team or its end users for a
  project's file. For the kit, that is a common name in the teams it serves, a usual project shape, a
  run started the way a skill's `## Invocation` shows, a harness the kit supports; the finding says
  which. `edge`: a combination that is not
  ordinary, two people whose names differ only by marks, a script the team does not use, a session
  that ends on the stroke of midnight. Evidence that the trigger was met once, a run trace, a record,
  an issue or a test, makes it `ordinary`, and so does a reach the reviewer cannot judge, since a
  wrong `ordinary` costs one `SHOULD FIX` and a wrong `edge` ships a defect at `NIT`.

Code, configuration, schemas and tests take no reach, whatever their round, a command block an
agent runs as written included, and a finding on both an instruction and the code it drives is
ranked as code. A baseline item a round other than `rules` holds, from the table above, gives way to
reach on a rule written for an agent: only a rule the project recorded keeps its severity whatever
the reach, per step 6 of `SKILL.md`.

**`contract` under `Contract: first`, and on a `screen` document.** The reference document is the
agreed contract where the profile says `first`, and for a `screen` document under either line, per
`shared/spec-docs.md`. A `screen` document whose `design_source` starts with `retired` is the
exception, since it follows the code. Where the document is the contract, the round reads it the
other way round: it checks the diff against the document as well as the document against the diff. A change that implements an
item differently from the document is `BLOCKING`, unless the same change carries the document back
to `IN REVIEW` for its approver, which moves the disagreement to the person who owns it. An item the
document still counts as not implemented is no finding while the diff leaves its code alone, and
neither is its old behaviour still running. Once the diff implements the item, the mark shields only
the branch its line names, per The sync obligation in `shared/spec-docs.md`: code that departs from
the item anywhere else is `BLOCKING` as above, whether or not the mark is still on, and a mark the change should have taken off, because the code now agrees, is `SHOULD FIX`.

**`rules` does not switch itself off.** A project that has recorded no conventions is exactly the
case `shared/review-checklist.md` covers: `atk:review` checks the baseline anyway and reports that
the project has recorded nothing. A `rules` round that fell silent there would go quiet at the one
moment it has something to say. It is never skipped; it can only come back empty.

**Why `removed` is not part of `lines`.** Deleted code leaves nothing in the file to read past, so a
single general instruction skips it every time rather than sometimes. The only way to look at it is
to be told to open it and nothing else.

**Why `criteria` cannot be folded into another round.** It is the only round that works downward from
the requirement to the code, so it is the only one that finds an acceptance criterion nobody
implemented. Every round that starts from the diff is blind to work that is absent.

**Why readability has no round.** An agent told to go and find hard-to-read code will find some,
whether or not any exists, and all of it will be `NIT`. One round like that fills the report with
`NIT` and the ten slots of the summary, per Cap in `references/report-format.md`, and returns
nothing in exchange. Readability stays something any round may raise when it trips over it, and no
round hunts for.

## How many copies a round runs

By default, one. Every round runs exactly once, and copies are what `--parallel <N>` asks for.

Copies still buy what they always did: a second pass over the same question finds some of what the
first missed. What the runs of this kit showed is how little of that they buy on the rounds that
start from the diff, and what it costs. On one 1,864-line change a single finding came back from 11
of 13 agents, and the five most-reported findings from 6 or more. On a 568-line change spread over
22 files, the earlier table spent 15 agents. The copies were mostly paying for the same finding
twice, and the bill landed on every review, including changes that only moved prose between files.
So the default takes its coverage from the round list, which is where coverage lives, and leaves the
copies to a person who asks for a deeper pass.

When copies are asked for, the rule on which rounds get them still holds: **a round that has to go
looking runs several copies; a round that only has to compare against a list runs once.** Copies buy
independence, and independence is only worth paying for where the agent does not know in advance
how many things there are to find. Three copies of a comparison return the same answer three times.

| Group | Rounds | What the agent is doing |
|---|---|---|
| Searching | `lines`, `boundary` | Reading for defects with no list of what to expect |
| Half and half | `removed`, `callers`, `exposure` | A bounded surface to open, then reading it for defects |
| Comparing | `criteria`, `contract`, `rules`, `tests` | Checking the diff against a list that already exists |

### The band: how the rounds are spread over agents

The size of the change decides one thing: whether all nine rounds run in one reviewer agent or each
in an agent of its own. It picks neither the rounds nor the copies. What measures that size is
**changed lines**, both sides of the diff counted:

| Band | Changed lines | Where the rounds run | Agents |
|---|---|---|---|
| 1 | 500 or fewer | All nine rounds and the sweep, in one reviewer agent spawned for the whole review | 1 |
| 2 | more than 500 | One agent per searching and half-and-half round, one agent holding the four comparing rounds, one for the sweep | 7 at most |

**Band 1 hands the whole review to one agent.** The session that asked for the review is usually
the one that wrote the change, and it carries every reason the author had. A reviewer holding those
reasons reads the diff the way the author meant it, which is the one reading `shared/team-roles.md`
rule 2 exists to prevent. It is also the most expensive context in the run: every tool call re-sends
the whole session, and a review makes dozens of them. A fresh agent starts with neither.

It is given the target, the paths to the requirement, plan or design, the conventions document, and
the newest earlier report on the same target, found per `references/report-format.md`, when there
is one, and nothing from the conversation. On a pull request it is also given, as a file in the run
directory, what the session read from the thread: the earlier summary's identifiers, its `If this
goes wrong`, and every answer and ruling with its finding's ID, since its tools read no thread, and
a finding it raised again against an answer it never saw would read as a reviewer that ignored the
author. It runs the skill from step 1 to step 6 as the calling agent of this file: it finds the
intent from those paths, runs the rounds in order, takes the sweep and the verdicts itself, and
writes the report. It returns the session summary of the skill's `## Output` and the report path,
and the session that spawned it relays that and nothing more. Under `--comment` the reviewer agent
posts nothing: the session shows the list from the report and posts on consent, per `## Ticket` of
the skill. A harness whose spawned agents cannot spawn agents of their own is the reason this stops
at band 1: above it the session has to dispatch the rounds itself.

Lines rather than files, because lines are what an agent has to read and files are only where they
sit. The number of files changes nothing. In this repository a change runs anywhere from 6 to 71
lines per file, so a file count punishes the change that edits one paragraph in each of twenty
documents and their mirrors, which is the cheapest kind of change to read. An earlier rule raised
the band past twenty files; on forty measured changes it sent eight of them to the most expensive
band that their line count alone would not have put there, and it is gone.

Five hundred is where that history splits. Fixes and documentation changes sat at 450 lines or
fewer, and what lay above 500 was almost all new skills and cross-cutting features, the changes
worth a clean context per round. On those forty changes the band spawns 124 agents, 26 of them
single reviewers, where the earlier table spawned 264. The number is a judgement, not a measurement
of where one agent starts to drop concerns, which is why the report carries the band and the count
behind it: the threshold moves on evidence, not on a feeling that a review was thin.

**A generated file counts toward neither number.** A file the repository regenerates is not read line
by line by anybody; it is an artifact of its source, checked by reading that source and the command
that writes it. Counting it measures work nobody does, and it takes very little of it to move a
change up a band: in one run 515 of 1,864 changed lines were an `openapi.yaml` and an
`api-types.generated.ts`, 28% of the number that chose the band.

Exclude a file only on evidence that the repository regenerates it: a header line saying so, a
codegen configuration or command that writes it, or a build step that emits it. The usual shapes, a
`.generated.` infix, a `generated/` or `__generated__` directory, a client or schema emitted from a
specification, are where to look and never the proof, because a project that hand-writes its
`openapi.yaml` is holding source there. Where the evidence is absent, count the file.

**For a file the diff touches, the evidence has to come from outside that file.** A header line is
text the change under review can add, so taking it at face value lets an author decide how closely
their own work is read: one line at the top of six hundred hand-written ones, and those lines leave
the count, possibly drop a band, and are never read closely. Require a codegen configuration, a
command, or a build step that names the path, and read it at the base of the diff. A header line on
its own is enough only for a file the diff does not touch.

The report carries both numbers and the files that came out between them, per
`references/report-format.md`, so a reader who disagrees with an exclusion can see it rather than
re-derive it.

**Out of the count is not out of the review.** The exclusion takes a file out of two numbers and
out of nothing else. Every round still opens it when its own job needs it, and three do: `contract`
and `exposure`, because a diff in a generated file is evidence that its source moved; and `callers`,
because a generated client or type is exactly where an exported signature changes while the code
calling it is written by hand. A `callers` round that treated the exclusion as a smaller diff would
find no signature change, close as skipped, and leave nobody checking that the callers were updated.
The mechanical scans of `rules`, for a credential or a debug statement, read the whole diff for the
same reason: a secret committed inside a generated file is committed.

What the exclusion says is that reading a generated file line by line is not work. It never says a
contract may move unwatched.

A run says which band it was in and what put it there, so a reader who thinks the review was too
thin, or too expensive, can see the number that decided it.

### `--parallel <N>`: the deeper pass

The flag works at any size. A person who types it on a 150-line change has asked for depth, and the
band does not overrule them. Under the flag every round runs in an agent of its own, the four
comparing rounds still share one, and the copies are:

| Group | Copies |
|---|---|
| Searching | N |
| Half and half | N - 1, never fewer than 1 |
| Comparing | 1 |

| `--parallel` | Round runs | Agents, sweep included |
|---|---|---|
| 1 | 9 | 7 |
| 2 | 11 | 9 |
| 3 | 16 | 14 |

These are the most a run asks for; a skipped round takes its agents with it. `--parallel 1` is not a
no-op: it spawns the rounds with no copies, for a person who wants a clean context per round on a
change the band would have kept in one agent. The flag overrides the band, never the cap below: an N
above what the machine allows drops to the measured value, and the review says so in one line.

### The machine's cap, and the cost

Cap the run by the machine before spawning anything. Read the available memory (`free -m` on Linux,
`vm_stat` with `sysctl hw.memsize` on macOS, `systeminfo` on Windows) and allow roughly 1.5 GB per
concurrent agent. The cap counts every agent in flight at once, which is not one round's worth: the
dispatch rule below keeps a second round running while the first is synthesized. Without copies that
is two agents, about 3 GB, and the cap rarely bites. Under `--parallel 3` it is two rounds of up to
three copies, about 9 GB, and it bites on an ordinary laptop, as it is meant to: it is the number
that decides what the run may do, and the tables above are only what the run would ask for. Where
the memory cannot be read under the flag, hold the searching rounds at 2 and the half-and-half
rounds at 1.

**Say what it will cost before the first agent is spawned.** The round list, the band, the copies
and the cap are all known by this point, so the run states the three numbers it has derived: how
many round runs, how many agents, and the concurrency the machine allows, then any model asked for
under the `Review agent model` line, per The model of a read-only agent in
`shared/host-capabilities.md`. `shared/host-capabilities.md` holds why, and the rule is not local to this file: the total of a run
is stated rather than bounded, because a person who can see it can stop it or pay it. The run does
not wait for an answer; the line is there so that stopping it is possible. A review that announces
its cost after a rate limit has stopped it has told the person nothing they could use.

Band 1 without `--parallel` states it in one line: one reviewer agent, nine rounds, nothing in
parallel. A harness with no parallel agents says instead that it spawned nothing and ran the nine
rounds in the session. Neither sentence is skipped, because a reader who finds no cost stated cannot
tell a run that owed none from a run that owed one and kept quiet. Where a `Review agent model` pair
matches the harness, band 1 without `--parallel` adds that the line reaches no agent here, since the
band 1 reviewer runs every round itself and takes no model; with no such pair it adds nothing.

## When an agent does not come back

An agent that dies halfway returns what it had, or nothing at all, and neither is distinguishable
from a pass that looked and found nothing. `shared/host-capabilities.md` names that as the reason to
bound concurrency; this is what to do once it has happened anyway.

Three states, named once and used everywhere after this, because a report has to keep them apart and
two of them used to share a word:

| State | What happened |
|---|---|
| `skipped` | The round's subject is not in the diff, so it never ran. The `Skipped when` column above says what that condition is for each round |
| `empty` | It ran, opened its subject, and reported nothing. That is a result |
| `dead` | It did not come back: the harness reported it killed, it ended mid-sentence, or it returned neither findings nor any statement of what it opened |

The three are never merged, and the report carries them as three different rows.

| What died | What to do | What the report says |
|---|---|---|
| Some, not all, copies of a replicated round | Close the round on the copies that returned, and count `[k/N]` over those, never over the number dispatched. Where only one copy comes back, its findings carry the round name rather than `[1/1]`, exactly as a round that only ever ran once does | How many copies returned, of how many were dispatched, and why the rest are missing |
| A whole round: no copy of it returned, or it had only one | Re-run it once | That it was re-run, or, if the second run died too, that the round could not be run |
| The closing sweep | Re-run it once. It has no copies, and what it looks for is what nothing else in the run is looking at | That it died and was re-run, or that the review shipped without a sweep |

Re-run once, not until it works. A second death is usually the first cause again, and a review that
keeps paying for it is spending the author's time on the harness rather than on the diff.

A review missing a round or a sweep is still a review, and it says so: name the question nobody
asked, so the author reads the list for what it is. What is not allowed is the silence, a review
carrying nine rounds' worth of confidence on eight.

## Which rounds may share an agent

Only comparing rounds, and only when every round being combined is a comparison. Never combine two
searching rounds: doing that recreates the agent that forgets its earlier concerns, which is the
whole reason the rounds exist.

Wherever the rounds are spawned, one agent holds all four comparing rounds; where nothing is
spawned there is nothing to combine. They are not split further under `--parallel`, because they
take no copies and four comparisons fit in one context.

Combining changes the number of agents, never the number of rounds: by default above the band 9
round runs land in 6 agents, under `--parallel 2` 11 land in 8, and under `--parallel 3` 16 land in
13. The closing sweep adds one more agent of its own, so a run comes to 7, 9 and 14. Those numbers
are what a report can be checked against, which is the reason they are fixed rather than left to
judgement. Each round still reports under its own name, and a combined agent returns its rounds
separately rather than as one pile. For the dispatch rule below, a combined agent counts as one
round, because it is issued once and returns once.

## How the calling agent drives them

**Dispatch one round ahead.** Issue the next round while synthesizing the current one, so the
synthesis hides behind the next round's run time instead of adding up nine times. Never dispatch all
nine at once: sixteen runs landing in one place puts the calling agent into exactly the forgetting
that this model spares the subagents. One round ahead, no more.

**The cap wins over the dispatch rule**, which is the order `shared/host-capabilities.md` sets. Both
rounds in flight are counted against the memory the machine reported, and where the two together
exceed it, the round ahead is what yields: run one round at a time and say so in the report's
run-shape section. Dropping copies to keep the second
round in flight is the wrong trade, because copies are what a searching round finds with and the
dispatch rule only buys back wall clock. A run that yields here is slower and is still the review
the band asked for.

**A round does not see what earlier rounds found.** Shown the list, an agent works toward it, and the
union of independent passes, which is what the whole design rests on, shrinks to a re-reading.
Duplicates between rounds are ordinary rather than rare, and synthesis deduplicates them. The one
pass that must see the list is the sweep at the end, whose job is finding what the list is missing;
it is not a round, and the section below says why.

That includes the polite form of the list. A round's prompt carries no "known already", no "do not
re-report", and no finding from an earlier round however briefly put: a round told that one false
sentence in the docs is already reported treats that surface as done and stops reading it, and
misses the three other sentences making the same claim.

**Which rounds overlap, and which earn their place.** The five that start from the diff, `lines`,
`removed`, `boundary`, `callers` and `exposure`, converge hard: on one 1,864-line change a single
finding came back from 11 of 13 agents, and the five most-reported findings from 6 or more. The four
comparing rounds behaved the way the split intends, at one run each: `criteria`, `contract`, `rules`
and `tests` each brought back something no other round saw.

So a high count says a finding is easy to see from the diff. It does not say the finding matters,
and ranking by it would put the obvious ahead of the absent, which is the one thing `criteria`
exists to catch. Severity comes from the failure a finding causes, never from how many agents
noticed it.

The rule binds what is handed to a spawned round. Where one context runs every round, the band-1
reviewer agent without the flag and a harness with no parallel agents, it necessarily holds
everything: run the rounds in order and keep only the deduplicated list between them, which is the
next rule and is as close to the blindfold as one agent can get.

**What the calling agent keeps between rounds** is the deduplicated findings that have been through
the verdicts in step 5 of the skill, with the facts for `If this goes wrong` below, and nothing
else. Raw output is dropped as each round closes. Kept, it grows across nine rounds into the same
overloaded context the rounds were cut to avoid.

## What the calling agent does first, once

Hoist everything whose result is the same for every agent. Work repeated N times costs N times the
wall clock to reach one answer. Under this model each hoisted thing also has a named consumer, which
makes the step worth more than it was, not less:

- Step 1 of the workflow, the requirement and design and acceptance criteria, feeds `criteria`. An
  agent with no stated intent performs a style check. The requirement is read where the Tracker
  section of `.atk/profile.md` says the spec lives, and on a tracker that means the ticket and its
  comments, per `shared/ticket-adapters.md`, since a decision is often settled in a comment after the
  description was written; its parent epic and that epic's comments too, where the ticket points to
  it or leaves its criteria open. A decision recorded there outranks an acceptance
  list the pull request's author wrote into its description, where its writer is matched, in the
  Team section of `.atk/profile.md`, to the role that owns that decision per rule 3 of
  `shared/team-roles.md`, as a ruling is matched in `references/report-format.md`; a comment whose
  writer is not matched is an open question to that owner, by name, and the list stands for that
  item meanwhile. The list is measured only where it agrees, or where no matched decision exists. A reference document that contradicts a later decision is drift,
  per Drift is not an unanswered question in `shared/spec-docs.md`, and neither `criteria` nor
  `contract` picks the side that stands: both raise it the same way, asking the decision's owner and
  the document's approver, by name.
- The resolved convention rules, with their IDs and text, per `shared/review-checklist.md`, feed
  `rules`. Resolving them once is also what stops several agents quoting several readings of one rule.
- Any compile or type check over the changed tree feeds `callers`. It is a function of the tree,
  identical for everyone, and its pre-existing failures need separating from introduced ones once.
- The changed-file list and the diff feed all of them. The diff is the masked `diff.patch` the
  reviewer rule in `shared/host-capabilities.md` describes, on every harness and for every agent
  this file spawns, since rule 9 covers a file written for another agent wherever it runs. The list
  of lines its masking took out goes to `rules` as a hoisted result. The argument is the one
  Masking a diff in `shared/secret-scan.md` gives for what is under review: `/atk:review <commit>`
  is its one-commit form, and a change not yet committed, which is what `atk:implement` and `atk:fix` hand over
  and what a review of paths in the working tree reads, is `--worktree`, since a range would carry
  none of it. A file the caller names as its intent, the draft report `atk:fix` writes before the
  call above all, sits in that diff as an untracked file and is still intent: it counts toward
  neither number, no round reviews it, and the report names it beside the files the count left out.
  A reference document in another repository comes as a second masked diff, written by the caller
  with `mask --worktree` run in that repository. The hunks of the document the caller names are
  part of the change, counted toward the band, and read by `contract` and `callers` as the first
  diff is; the rest of that diff is someone else's work, named in the report and read by no round.

## What each agent in a round is given

The same prompt, differing in nothing. That holds inside a round and is false between rounds, where
the difference in scope is the point:

- The round's own job: what to open first, what to look for, and what makes it return nothing.
- The intent from step 1, and the acceptance criteria it was built to.
- The full changed-file list and where to read the diff. The full list, for every agent: rounds
  divide the question, never the files.
- The convention rules with their IDs and text, and the instruction to cite the ID and quote the rule.
- The paths to leave alone and the language to write in, per the reviewer bullet of
  `shared/host-capabilities.md`, since the agent starts without the project's instruction files.
- The compile or type check result, with the note that it is not to be re-run.
- The instruction to change nothing and start nothing, per the rule that a reviewer changes nothing
  in `shared/host-capabilities.md`: no edited file, no install, no service, container or database, no
  migration applied anywhere. A finding that only running the change would settle comes back with
  that check named, for step 5 to give it a verdict: `CONFIRMED` when reading settles it after all,
  `PLAUSIBLE` when only running would.
- The severity scale from the skill, and the instruction to return every candidate whose mechanism it
  can name, together with the trigger that mechanism depends on. An agent that quietly drops what it
  half believes has decided the verdict alone and skipped step 5, which is where most missed defects
  go.
- On prose an agent follows, rule 5's default quoted from `shared/team-roles.md`, the two reach
  values above and the five consequences of step 6 of `SKILL.md`, quoted, with the instruction to
  give each candidate its reach and its trigger, and to return a candidate the default handles
  marked as such rather than drop it. An agent in a target project cannot open the kit's files, so
  the prompt carries them.
- The instruction to return each candidate as its own entry, never as a clause inside another's
  description. A second mechanism tucked into a `NIT` about something else takes that `NIT`'s
  severity and gets no verdict of its own.
- The instruction to return, beside its findings, each "checked and fine" that rests on a claim the
  code can settle: A needs B, A is guarded at C, every caller already passes D. Step 5 checks these
  like candidates, and a wrong one becomes one: it is a missed finding that reads as coverage. A bare "nothing
  found" states no claim and is not checked.
- For `exposure`, `contract` and `boundary`, the facts each owes `If this goes wrong`, per The two
  lines of If this goes wrong below, returned beside the findings and apart from them.
- The instruction to read around the changed lines rather than whole unchanged files, which is what
  keeps a large diff inside one context.
- Rule 9 of `shared/team-roles.md` in the agent's own words: never open or search the files the
  table of Paths that are a finding on their own in `shared/secret-scan.md` lists, quoted into the
  prompt as that table writes them with the paragraph under it on the two rows a search pattern
  cannot express, and write any secret value it cites as `<redacted: kind>`. The prompt carries the
  list because an agent on a harness without the kit's agent sees nothing else.
- Where the diff is: `diff.patch`, by its path, and the instruction to read the change there and
  nowhere else, on every harness, never through a command that prints a patch or a file's content
  unmasked, quoting the list under Masking a diff in `shared/secret-scan.md`. An agent with a shell
  could run them, and what they print is the change, or its history, before masking.

On Claude Code every agent this file spawns, rounds, copies and the sweep, is
`atk:read-only-reviewer`, per the reviewer rule in `shared/host-capabilities.md`; only the band 1
reviewer is not. A round that would settle a question from history returns the candidate with the
`git log` or `git blame` it could not run named.

An agent returns its own findings, each with file, line, severity, the failure it causes, and a
concrete suggestion, and on a rule written for an agent its reach and its trigger. It does not rank against anyone else, because it cannot see them.

## Merging what comes back

Per round, as the round closes, not once for the whole review:

1. **Collect** every finding from every copy, keeping which copy raised it, and split out any
   second mechanism still riding inside a finding's description, per *What each agent in a round is
   given*.
2. **Deduplicate.** Two findings are the same when they cite the same file within about ten lines and
   describe the same cause, however differently they are worded.
3. **Count.** Each unique finding carries how many copies raised it, as `[k/N]`.
4. **Check the lone ones.** A `[1/N]` finding goes through the verdicts in step 5 like any other
   candidate, and is reported when it comes back confirmed or plausible. Being raised once is not a
   reason to refute it: a finding nobody else saw is as likely to be the sharpest one as it is to be
   wrong, and the only way to tell is to look.
5. **Reconcile severity.** The majority severity wins. A tie takes the higher one and says in the
   finding why it was raised. A verdict of `PLAUSIBLE` holds the result at `SHOULD FIX` or below,
   whatever the majority said. On a rule written for an agent, reach is settled before severity:
   copies that disagree take `ordinary`, a copy that gave none counts as no vote, and step 6 of
   `SKILL.md` then ranks by the settled reach.
Then once, after the last round has closed, across rounds:

7. **Deduplicate again**, by the same test as step 2. Duplicates between rounds are ordinary, so this
   pass is not a formality.
8. **Keep every tag.** A finding two rounds raised carries both, in the order the rounds ran:
   `[3/3 lines] [2/2 boundary]`. Dropping one would hide that two different questions reached the
   same line.
9. **Take the highest severity, not the majority.** Reach is settled first, across rounds, by the
   rule of step 5, and each round's severity follows from it. Across rounds the majority rule of
   step 5 does not apply: the number of rounds that noticed something is not evidence about it, and
   a round that saw the worse consequence is not outvoted by two that saw a milder one. Say in the
   finding which round set the severity.
10. **Renumber** in the skill's own order, severity first, into the severity-prefixed identifiers of
    `references/report-format.md`: `B`, `S`, `N`, from 1 within each severity, never one sequence
    across the three. The cap, per Cap in `references/report-format.md`, on what the summary and
    the comments carry, applies to that final merged list, never to one round's and never to one
    copy's.

`[k/N]` means something only between copies of one round. A round that ran once carries its round
name instead: `[1/1]` would invite the reader to think eight other agents looked and disagreed, when
no other agent was ever asked the question.

## The two lines of If this goes wrong

The calling agent writes the section at step 6, once the verdicts are in, so an item can point at a
finding by its ID: in band 1 without `--parallel` that is the reviewer agent, and in band 2, under
`--parallel`, and where nothing can be spawned, the session that drove the rounds. It adds no round
and no agent, because three rounds already open what the two lines rest on, and each returns it with
its `path:line`, or says there is none:

| Round | What it returns for the section |
|---|---|
| `exposure` | What the change writes over, deletes, sends or publishes that a revert does not take back |
| `contract` | A changed contract another party may already be using |
| `boundary` | Where a failure of the changed code shows, and who or what reads that place |

The calling agent opens each cited line before using it, as it does for a "checked and fine". A round
that was skipped had no such subject; a fact lost with a round that died is undetermined, and the
item says so. What the section says is in `references/report-format.md`.

**On a later review** the section still speaks for the whole change, whatever the scope read, since
the whole change is what gets merged and reverted. A review of a delta starts from the section of the
earlier report, or of the earlier summary on the thread, corrects what the delta moved, opens each
line it carries over again at the current head, and names the review it came from. Where the earlier
review has no such section, the items cover the delta alone and say so.

## The sweep

Step 5 of the skill closes with one pass over the gaps, run once the verified list exists, after
the last round has closed and before the renumbering.

Give it its own agent, and hand it the list. The calling agent has driven every round, holds every
finding and has read the diff many times over; it is the most loaded context in the run, and the
sweep is the one job that asks for a fresh reading of that diff against that list. The two compete,
and on a large change the sweep is what loses. An agent that starts with the list and nothing else
does the same job with none of that behind it.

What a first pass misses is predictable, so the sweep starts there: code moved or extracted that
left a guard or an anchor behind, setup and teardown that stopped matching each other in a test, a
default flipped in configuration, a predicate that turns out to have a side effect, a lock whose
scope quietly shrank, and a listed finding's claim or pattern repeated elsewhere, below.

In band 1 without `--parallel` the reviewer agent runs the sweep itself, like everything else. It
started fresh, so the competition above is smaller there, and a spawned agent cannot always spawn
another.

It is not a round. It ran last, with every round's findings in front of it, so its candidates carry
neither `[k/N]` nor a round name and are labelled as coming from the sweep. Tagging one `[1/N]` would
tell the author that other agents looked at it and stayed silent, when in truth none of them saw it.

Its candidates come back as candidates. The verdicts in step 5 and the ranking in step 6 stay with
the calling agent, because what is delegated is the search and never the judgement.

**Other locations of a listed finding.** For each finding on the list that is a false claim in a
document or a faulty pattern in code, the sweep searches the diff for the same claim or the same
pattern elsewhere: the other documents that say it, the mirrors in other languages, the other call
sites written the same way. Each one comes back as a further location of that finding, by its
identifier, never as a new candidate, so it does not count toward the eight. A finding spanning
four files is one finding with four locations, per `references/report-format.md`, and the report
that names one of the four has left the author to find the other three the hard way. The calling
agent checks that each location really carries the same cause before adding it.

Its own agent is not the same as one more round. A round runs alongside its copies and is handed no
list; the sweep runs alone, after every round has closed, and the list is the whole of what it is
given. Dispatch it with the others and it becomes one more opinion, because a pass that cannot see
the list cannot look for what the list is missing.

## What the report adds

On how the run went, six things, and no more: the band the change fell in and the counts that put it
there, gross, net of what the repository regenerates, and naming the files that came out between
them; the cost stated before anything was spawned, and any deviation the cap forced on it; whether
the calling agent, which takes the verdicts and the ranking, was a fresh reviewer agent or the
session that wrote the change, as it is above band 1, under `--parallel`, and on a harness that
cannot spawn; which rounds ran, which were skipped and why, which came back empty, and which died; a
`[k/N]` tag on each finding a replicated round raised, every tag kept where more than one round
raised it, with a round name on the rest and the sweep's own findings labelled as coming from the
sweep; and, where a finding or a dropped candidate is on a rule written for an agent, the count by
reach and the count dropped to the default of rule 5, per Rounds in `references/report-format.md`. A
reader who knows three of three copies raised something reads the list differently from one who does
not, and a reader who thinks the review was thin can see the number that decided how wide it went.

Beside the findings and those six, the rounds owe the report only the facts for
`If this goes wrong`, per The two lines of If this goes wrong above. `references/report-format.md`
holds the report's sections and their order.

The review is still one model's work, and the report never presents a count as agreement between
people. `shared/team-roles.md` rule 2 holds at any number of rounds: the reviewer is a person, and
this is what that person reads before they start.

## Called again after a fix

Two callers reach a target that already has a report. A skill's review and fix loop names the
first report in its prompt as the earlier report, per `shared/review-fix-loop.md`: it gets a review
of the fix, as below, and is asked nothing.

Any other call that finds an earlier report on the same target, or an `atk:review` summary on the
pull request, through `## Output` of the skill, a person typing `/atk:review <target>` among them,
settles its scope first: before the lines are counted, so before the band-1 reviewer or any round is
spawned. The run states two scopes and asks which one:

- **The delta**: what changed since the head the earlier report records, plus what it reaches, as
  below.
- **The whole change**, from its base, as a first review reads it; identifiers still carry forward,
  per `references/report-format.md`, and each earlier finding is still checked by its identifier as
  below.

Each with its counted lines, and with the newest review on the target that read the whole change, by
path, date and head, since that is all the coverage a delta inherits: the earlier report names it
when it was a delta, so it is one read away. An earlier review that records no scope, a report
written before the scope fields or a summary posted before its opening carried one, is named in the
question as `scope not recorded`, never taken as a full read, unless it is a first review: a report
that says its numbering started at 1, or the oldest `atk:review` summary on the pull request; where
every earlier review is so, the question says no full read is known. The answer is a `gate` line of
the trace, per `shared/run-trace.md`, and goes into the report. A run with nobody to ask reviews the
whole change and says why, since a narrower scope chosen by nobody is how a delta's verdict gets
read as covering what it never opened.

The delta is offered only where it can be computed. An earlier head that can no longer be read, a
force-push having removed it, leaves the whole change alone, said so. One that is readable but not
an ancestor of the current head means the history was rewritten: the delta is then the diff between
the two heads, which also carries whatever a new base brought in, and the question says so. On a
working tree the delta exists only as the files the person names as changed since.

Where the scope is the delta, a fix loop's always is, a review of the fix is not the one round that
raised the finding, because a fix to a document can break the test that asserts what it says, and a
fix to a guard can move a contract. Nor is it the whole change from the start, because what did not
change since the first review has already had the rounds of the review that read it, and nothing
more than those.

The delta is what changed since the first review, plus what that change reaches: the callers of
anything it changed, and the tests and reference documents that describe it. What changed is found
two ways. On a committed target it is the diff from the head the first report records. On a working
tree, where both reviews sit on the same head and git holds no trace of the tree the first one read,
it is the list of files the caller names as touched by its fixes; a working-tree second pass called
without that list says so, and reviews the whole change rather than guess. The rounds for it are
chosen the way step 3 of the skill chooses them for any diff, and the band follows from the size of
that subject, not from the size of the original change. Every finding of the first review that the
fix set out to close is then checked by its identifier, and the report says of each whether it is
closed or still open, and, where the author answered it on the pull request thread, carries that
answer per *What the author answered is read with it* in `references/report-format.md`.

For a fix loop, the first report is the one the caller names in its prompt, not the newest found by
name: a working-tree report is named after a slug of its paths, and a fix touches fewer paths than
the change did. For any other call it is the earlier report the scope question named. The report
says it is a second pass, names the first report by its path, carries the scope fields
`references/report-format.md` lists under What this was reviewed against, and lists the rounds that
ran this time. A finding the fix closed goes in `## Closed since the first review`, per
`references/report-format.md`. A finding that stayed open keeps its identifier and a new one takes
the next number, per Finding identifiers in `references/report-format.md`, so the caller can tell a
finding that survived the fix from one the fix introduced.

## When the host cannot spawn agents

The nine rounds run one after another in the session that asked for the review, and the report says
so: that the reviewer shared the author's context, above the band that the rounds shared one context
too, and under `--parallel` that the copies asked for were not run. That is the degradation rule in
`shared/host-capabilities.md`.

This is where the round model costs less than the one it replaced. Losing the ability to spawn loses
the reviewer's distance from the author, the separate context each round gets above the band, and
any copies asked for, and nothing else: the coverage lives in the round list, and the round list
runs in full on any harness.
