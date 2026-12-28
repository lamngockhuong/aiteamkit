# Skills Overview

Twenty-five skills covering a team's delivery lifecycle. Each entry says what the skill produces, when
to reach for it, and when not to.

Read this before adopting the kit: every skill works alone, and a team can start with one.

`atkx`, the plugin beside `atk`, adds three skills that belong to no phase, `atkx:skill-eval`,
`atkx:doc-audit` and `atkx:request-audit`, described after the last `atk` skill.

## Where they sit

```mermaid
flowchart TD
    subgraph L0["0. Setup"]
        direction LR
        I["init"] --> T["tailor"]
    end
    subgraph L1["1-2. Requirement and estimate"]
        direction LR
        IN["intake"] --> C["catchup"] --> E["estimate"]
    end
    subgraph L2["3-4. Design, split, sequence"]
        direction LR
        D["design-doc"] --> SP["spec"] --> B["breakdown"] --> CV["convention"] --> P["plan"]
    end
    subgraph L3["5-6. Build and test"]
        direction LR
        IM["implement"] --> V["verify"] --> R["review"] --> Q["qa"] --> RC["run-cases"]
        R -.->|Blocking findings| IM
    end
    subgraph L4["7-8. Release, operate, learn"]
        direction LR
        RL["release"] --> IC["incident"] --> RT["retro"]
    end
    L0 --> L1 --> L2 --> L3 --> L4
    L4 -.-> NC["Next cycle<br/><small>starts again at intake</small>"]
```

Four skills answer an event rather than a phase: `fix` when a defect is reported, at any point;
`security` on a schedule, or before or after a release; `onboard` when someone joins; `handover`
when someone leaves or a phase ends. `help` answers a
question instead: which of the others to run, read from the state of the project. `orchestrate`
carries several pieces of work through the phases at once, running the others as jobs.

`atk:init` runs once per project. It writes `.atk/profile.md`, which tells the skills that touch
code how this project is tested, built, and laid out. `atk:implement`, `atk:fix` and `atk:verify`
stop without it. `atk:plan` continues and says in the artifact which parts it inferred. Every other
skill runs without it.

---

## `atk:help`

**Produces.** No file. An answer in the session: the skill to run next with the line to type, the
evidence in the project behind it, what that skill needs first, who approves what it produces, and
every artifact still waiting on a named person, its approver or, for a draft design, its author.

**Use when.** You do not know which skill fits, you want to know what the project is waiting on and
what comes next, or you want to know what one skill is for before running it. `/atk:help <skill>` explains
one skill; a question routes that situation to one skill. A question no `atk` skill covers but an
`atkx` skill does gets that skill, with the line that installs it when it is not installed yet.

**Do not use when.** You already know the work. "Help me fix this bug" is `atk:fix`, and a new
member getting started on the project is `atk:onboard`, which writes the document they follow.

**The habit that matters.** It reads the approval state, not the file list. A requirement at
`IN REVIEW` is not one to design against, so the answer names the person it waits on rather than the
next skill. It reads the kit's own skills at run time, so it never recommends from a stale copy, and
it never runs what it recommends: which skill runs is the asker's call.

---

## `atk:orchestrate`

**Produces.** A proposal record at `docs/records/orchestration/<YYMMDD-HHMM>-<ticket>-<slug>.md`: for each
piece of work, where it stands and the chain of `atk` jobs it still needs, each with the agent, the
way it runs, and the person who answers its questions. Once approved, the jobs themselves: each
piece in its own worktree and branch, its artifacts at the state their skills give them, and code at
a local commit with an `atk:review` report. A run state under `docs/derived/orchestrate/` that git
never stages.

**Use when.** One or several pieces of work have to move through the kit, a client request, an
approved design and a ready plan side by side, and one coordinator should carry them rather than a
person running each skill by hand. A breakdown whose owners are confirmed turns its tasks into pieces the same way.
`--concurrency <n>` caps how many pieces run at once, `--sequential` runs one job at a time, and
`--resume` offers the runs that stopped before their end, for you to pick one.

A job writes its question to its result file before it asks, so one asked in plain text in a pane
reaches you rather than reading as a job that failed. You may type in a job's pane: while its input
holds text, the coordinator sends nothing there, clears nothing, and tells you which pane. Where it
cannot read an agent's input, the proposal says so, and you answer that agent's questions in its pane.

While jobs run in panes you can go on talking to the coordinator, where its harness reports the end of
a background command: the wait runs in the background, and a job that stops with a question reaches
you without your asking. Elsewhere, and under `--unattended`, it waits inside its turn, and the
proposal says which it will be.

A new worktree has no installed packages, so before a piece's first code job, the coordinator
installs them with the profile's `Setup` command. The proposal shows that command, for
which pieces, and what it may do, and you approve it with the rest. A changed git configuration or
lockfile is brought to you before any job starts, and an install that fails stops its own piece only.
To keep two jobs from running the whole test suite at once, give a command that makes heavy commands
take turns; without one, the proposal says that they do not.

`--unattended` keeps building while nobody is there to answer. A gate of a short, fixed list, an
option choice inside a draft design or plan that changes no story or criterion, the medium plan
confirmation of a fix job, or the wait for a draft's approval one artifact deep, is passed
provisionally only when every read-only lens agent of the roles that own it picks, cold, the option
the job's skill recommends, or for the wait on a draft's approval the fixed option of building on it
as written. The question stays open in the artifact under its owner's name, and
every gate the run met, passed or parked, becomes an entry of one decision queue that `--resume`
asks first, each accepted or rejected by its person, a parked one answered, and one whose owner cannot answer closed by the run's approver. It never answers a gate, never approves an
artifact, never crosses the consent line, and passes at most eight gates per run; every other gate
parks its chain as before, and a rejected entry's work is redone from its base on the person's
option.

**Do not use when.** There is one piece of work and you want the next step for it, which is
`atk:help`; you want an epic split into owned tasks, which is `atk:breakdown`; or the work has no
team artifact and no approver, which is outside this kit; or the project spans several
repositories, which the skill refuses for now.

**The habit that matters.** It proposes before anything runs, and it relays rather than answers.
Every interview question, approval prompt and plan confirmation a job meets reaches the person it
names word for word; every artifact waits for its own approver before the next job builds on it; and
nothing leaves the local repository. It runs jobs in agents in terminal panes where the machine has
a multiplexer, in the host's subagents where it does not, and one at a time in the session
otherwise, so no team is blocked for lacking a tool. A permission prompt of a job's own agent CLI
is not a gate: you answer it in that job's pane, never the coordinator, and the close leaves your
tree on the branch it started on. Before the close, you are asked per branch whether to run
`atk:verify` on it, one branch at a time, with `--baseline` preselected for a fix whose symptom is
runtime output.

---

## `atk:init`

**Produces.** `.atk/profile.md` in the project: the shape of the project, with the table of member
repositories where it spans several; the test, build, and lint command per app, the layer
layout with a standards document and a reference module for each, the docs roots, the tracker and
where the spec lives, who approves what, and how to start the application and confirm a side effect
in its data. Where the project keeps its own spec templates, the kinds table names each one in a
`Template` column, proposed from the files it finds and confirmed by a person.

**Use when.** A team first installs `atk` in a project, and again when the project has moved on from
what the profile says. `--audit` compares an existing profile against the repository and changes
nothing, and reports a `Template` path that no longer exists or that git does not track, and a
`Version rule` line its kind's template has made stale; when the user answers the drift in
the same session, the run says so and continues as an update.

**Do not use when.** You want the kit configured once for every project. A profile is true of one
project and is committed with it; the kit itself holds no project facts.

**The habit that matters.** It reads the repository before it asks. A question the package manifest,
the CI workflow, or the test directory could have answered is a question it does not put to a
person. What no file can answer becomes `TBD` with the name of whoever owes it, never a guess.
It also resolves where the project root is before reading anything, so a parent repository holding
several team repositories, and a directory belonging to no repository at all, are both named out
loud with what the profile there can and cannot be, before the file is written.

---

## `atk:tailor`

**Produces.** `.atk/overrides/<skill>.md` in the project: what this team wants one skill to do
differently, as a `## Before` section, an `## After` section, or both, with the role that owns the
skill's output named as approver. It takes effect once that approver moves it to `APPROVED`, and
not before. Under `--feedback` it produces a record instead, at
`docs/derived/feedback/<skill>-<YYMMDD-HHMM>.md`, in a fixed shape: the run in a table, the findings counted
and split by where each one lands, one row per finding carrying a severity and the line of the
definition it cites, a section per finding, and which steps of the skill ran out of how many.

**Use when.** The team keeps making the same correction to what a skill produces, a client or an
internal standard adds a step the kit does not know about, or an override written earlier no longer
matches the skill it belongs to. `--audit` checks every override file in the project and changes
nothing. `--feedback` takes a run that went wrong and sorts each finding into an override for this
team, a record for whoever wrote the skill, or neither, and the record leaves the project only when
asked. The skill need not be one of the kit's: a run of the project's own skill or of another kit's
is recorded the same way, minus the override, which only an `atk` skill would read. Run without a
skill name, `--feedback` takes the skill from the session, asks which one when more than one of the
kit's skills has run, and asks outright when none has. `--feedback <skill> --runs [<dir>]` reads
the run traces every skill leaves under `docs/derived/traces/<skill>/` instead of the session, counts
what repeats across them, a step skipped, a long wait, a ceiling reached, a correction made again,
as "in 9 of 12 runs" with the runs behind it, and sorts each pattern the same way; `--since
<YYYY-MM-DD>` keeps the later traces only. It deletes nothing while it reads; once the record is
written, it offers to remove the oldest traces of that skill beyond twenty, and removes them only on
a yes. No other run removes a trace.

**Do not use when.** The rule is about the code rather than about the skill. "Every pull request
needs a test" is checkable by a person with no kit installed, so it is a `CONV-NNN` row that
`atk:convention` writes and `atk:review` enforces. "`atk:review` should also check our i18n helper"
is about the skill and belongs here. When both readings fit, the rule about the code wins.

**The habit that matters.** It refuses. Eleven things an override may never remove are listed in
`plugins/atk/shared/project-overrides.md`, and the approver line, the rule that a skill does not decide what a
role owns, and the consent line before anything leaves the local repository are three of them. A
refused instruction is not dropped in silence: the skill says which of the eleven it breaks and
offers the nearest thing that does not, which is usually an instruction that surfaces the decision
earlier rather than one that takes it.

---

## `atk:intake`

**Produces.** A requirement artifact: the request quoted verbatim, the current behavior cited to
file paths, user stories, `Given / When / Then` acceptance criteria, an out-of-scope list,
assumptions labelled as assumptions, and open questions each naming the person who must answer.

**Use when.** A request arrives as a chat message, a meeting note, a mail, or a one-line ticket, and
the team cannot start from it. Also when two people read the same ticket differently, and when the
request is a Figma design: `--design <figma-url>` reads it, records which frames were read, and
turns what the user can see on them into stories, while anything the design does not show is proposed
with its source or asked. The screen's component table is `atk:spec --kind screen`, not this skill.
When the request comes from more than one source and they disagree, a message saying 5 photos and a
design saying 10, the artifact quotes both and asks a named person; the skill never picks one.

And when the client wants an existing app built again and has no document of what it does:
`--observe <file|dir>` reads screenshots, videos and manuals of it and writes three to five scenarios
per behaviour, each with a starting state, an action, a visible result, and a label saying how the
result is known: `From material`, `Inferred`, `Not observed`, or `Results differ` where two items say
different things. A scenario becomes an acceptance criterion only after the approver, or someone the
approver named, keeps or changes it. `--decide` on the written requirement records the answers that
come later. Material showing real people's data is read only once a named person at the client has
agreed. The skill opens no URL: given one, it says so and asks for material instead.

Before a requirement is approved, `--review` reads one somebody already wrote, in a file, a ticket or a
pull request, whether the kit wrote it or not. It splits the client's request into points and checks
that each reaches a criterion, a line out of scope or an open question: a client who asked for "export
to CSV and send it by mail" and got a requirement for the export alone is a `BLOCKING` finding, with
the missing words quoted. It then checks the criteria against the request, the reference documents and
the code, and whether each can be tested. A point still waiting for a named person is listed as open,
not as a defect. The findings go to a derived report; the requirement is not touched, and `--comment`
posts them only after the comment was shown and accepted. `--against <source>` names the request where
the requirement does not quote it.

**Do not use when.** The requirement is already agreed and written, and nobody asked for it to be
reviewed; you want effort numbers (`atk:estimate`) or a technical approach (`atk:design-doc`).

**The habit that matters.** Criteria such as "works correctly" or "is fast" are rejected rather than
accepted quietly. They become a number, a state, a visible result, or an open question.

---

## `atk:catchup`

**Produces.** For an epic: what the work is and for whom, why now, scope in and out, a table of
every unit the work touches with the path it lives at and the roles that reach it, who decides
what, the terms a newcomer will not know, the places it is easy to go wrong, and an understanding
check the developer answers before writing any code. For a pull request: the same brief scoped to
the diff, without the check. For a document, a local file, pasted text, or a link read through a
connection the harness has: a temporary page, held out of git, that explains it in plain words,
finding by finding or section by section, with the document's IDs, severities and evidence kept as
they are, a summary table, a suggested order of work that names who decides it, and the questions
it leaves open. A review report's page reads further, with no flag: each finding gains What the
repository says, a scenario, whether it happens in practice, why the code is this way, and what the
fix really costs. That layer is read through agents from six bounded sources at the reviewed commit,
every line cited by `path:line`, masked, and absent for a credential finding. `--findings` on a
pull request URL explains the newest `atk:review` posted there instead of the diff, counted only when
its writer is a person of the Team section or the person running the skill confirms it.

**Use when.** Someone picks up an epic they did not help write, joins work already in flight, or has
to review a pull request in an area they do not know. Or someone is handed a document they have to
act on without being a specialist: a security record of the kit, a vendor's penetration test report,
a client's specification.

**Do not use when.** The person is new to the project rather than to this piece of work
(`atk:onboard`), the requirement itself is unclear rather than unfamiliar (`atk:intake`), a client's
document is to be turned into requirements rather than understood (`atk:intake` again), or what is
wanted is a document of what the merged work now does, which is `atk:spec` and has to stay true long
after a brief is thrown away.

**The habit that matters.** The understanding check is answered by the developer, not filled in by
the skill. A brief nobody has to respond to is a brief nobody has read.

---

## `atk:estimate`

**Produces.** Points and hours per task, feature, or screen, each with its basis and confidence,
and a visible risk buffer, with the total split by discipline (BE, FE, QA) in points and hours and, for a sheet in hours,
given in man-days too. Capacity and the sprint commitment are not in it: the PM works them out in sprint
planning from these numbers and the team's resources. Beside the sheet it keeps a dated snapshot of
the tracker's comparables under `docs/derived/estimate/`, held out of git, which the next run
refreshes and which stands in for the tracker while it is down.

**Use when.** Before sprint planning, a client asks how long, or scope changed and the numbers need
redoing.

**Do not use when.** The items have no acceptance criteria, neither on the ticket nor in a design it
links or a pull request that names it. The skill will mark them `NEEDS INTAKE`
rather than guess, which is the correct answer but not the one you wanted.

**The habit that matters.** Every number carries the basis it came from, usually a comparable past
item with the time actually spent on it, read from the tracker before the git history. A number without a basis cannot be argued with or learned from.

---

## `atk:design-doc`

**Produces.** A technical design document: current state cited to `path:line`, decision criteria,
two or more compared options, the chosen data model and API contracts, migration and rollback,
risks, its open questions with the person who answers each, required reviewers, and the matching
ADR.

**Use when.** Before implementing anything touching a schema, a public contract, a shared module, or
more than one service. Where the profile says `Contract: first`, the design states the contract in
summary and names the reference documents `atk:spec --from` writes from it, and every other one the
change makes untrue, rather than carrying every field twice. Every design ends with its open
questions, each naming the person who must answer it.

`--spike "<question>"` comes first when the comparison cannot be scored until something is found
out: whether a library does what its page says, whether the real data migrates in the window. It
answers that one question inside a time box somebody set, keeps any prototype out of the change, and
ends in a spike record with a recommendation rather than a design.

`--challenge` runs before the design goes to review: one agent per role that must sign it, TL,
BrSE/BA, QA, SRE, and a security lens where the design touches trust boundaries, reads the draft
with nothing of the conversation and raises what that role would raise. Objections that survive a
check against the code are answered as changed or left open for the person who holds the role, in a
`Pre-review objections` section that says plainly it is not a review and not an approval.

`<design-path> --answer` records the answers to those open questions while the design is `DRAFT` or
`IN REVIEW`:
verbatim, with who gave them, in an `Answered` subsection, and each section an answer changes edited
to match, the ADR included. A design is edited in place until it is `APPROVED`, and superseded after.
Every answer from someone other than the person named, and every partial one, is settled by the
approver before the design is approved; a name that only partly matches the person named counts as
someone else until confirmed. A design path given alone, while the draft is still
`DRAFT`, finishes it from the first missing section or takes its author's revision, and takes
`--challenge` and `--adr` there.

**Do not use when.** The change is local and reversible. A design document for a two-file fix costs
more than it returns.

**The habit that matters.** One option is a plan, not a design. The document includes the option the
team would have picked by default, and says why it loses.

---

## `atk:spec`

**Produces.** The reference documents a team reads long after the work that produced them merged: the
API contract per resource in `docs/api/`, the schema per table in `docs/database/`, what a feature
does in `docs/features/`, and the components of a screen in `docs/screens/`, one row per component
read from its Figma design. One file per subject, named after the subject, updated in place.
`--check` reports where a document and the code disagree, and for a screen whether its design has
moved, and changes nothing.

Beside them, where the kit's template is the shape or the project already keeps one, two documents
that are not a subject: `docs/api/conventions.md`, the status codes, the error body and the error
codes every resource document cites rather than restates, and `docs/database/index.md`, every table
with its document and an `erDiagram` whose names match the table documents exactly. A screen spec
carries an Events table, what the screen does on opening, on an action and on an error, and each
component can name the endpoint it calls. A few rules hold whatever shape a document copied, and
`--check` reports a breach of each: a part that does not apply says `N/A` and why, an endpoint behind
authentication lists its `401` and `403` where the document lists outcomes, an example body parses,
no value the document carries, a table cell, a sample request or a history row as much as an example,
holds a real secret, a real person's data or an internal host, and a `*_id` column with no foreign key
says why.

Where the project keeps spec templates of its own and names them in the profile, an empty directory
takes its shape from that template rather than the kit's: the template's own front matter is kept
with the kit's fields added beside it, a change-history table gains a row and a version moves by the
template's rule, and what the kit still needs, open questions, the not-implemented mark, a screen's
node IDs, goes where the shape keeps notes. The skill never fills a field that records approval.
When the Tech Lead answers whether a file already in a spec directory is the conventions document,
the schema index, or a template, the skill records that answer as one line in the profile, an
approved one included, so the question is not asked again; so is the Tech Lead's rule for moving a
version where the shape came from no template. Where the documents already in a directory are in
more than one shape, the skill follows the shape most of them share, a tie going to the most
recently committed, and says so in its summary; a tie git cannot break holds the write and asks the
approver which shape, and records the answer in the profile. Run again on code that has not changed since the document was last written,
it changes no line and lists what it newly noticed in its summary instead, so a document's version
moves only when its code does.

A document cites the code by declaration, `internal/member/handler.go#Handler.Create`, a
configuration key or a heading's anchor, never by line number, since a line number stops being true
at the next edit above it. Every write converts a `path:line` left from before, across the whole
document: it reads the code at the commit that wrote that citation, checks the declaration found
there against the sentence citing it, and lists in its summary any it cannot settle rather than
guess. `--check` reports a citation whose name has gone as a stale citation, not as drift.

**Use when.** A project has no written contract, a merged change left one behind, or nobody trusts
the documents any more. `--sync` folds the change on the current branch into the documents it
touched. In a project whose profile says `Contract: first`, also when the contract has to exist
before the code: `--from <design-path>` writes the document from a design in review, marked
`implemented: no`, so frontend, backend and QA build against the same page while the code catches up.
It also searches the docs for the documents the design makes untrue without naming them, lists the
existing ones it names that nothing has rewritten yet, and asks which of them to write in the same
run.
And when a BrSE needs a screen spec to review: `--kind screen --design <figma-url>` drafts one from
the frame, proposes what the design does not show with its source cited, and asks the rest by name.
Where the agent has no Figma connection, it says so and reads a directory of exported images instead.
Run it again after the design changes, and only the rows that changed are rewritten.

**Do not use when.** The question is still which approach to take. That is `atk:design-doc`, which
compares options and stops; this skill describes what was actually done, or, contract-first, what
the design agreed. Nor from a ticket or a draft design: `--from` takes a design somebody is
reviewing, and nothing less.

**The habit that matters.** The shape comes from the documents the project already keeps, not from
the kit. A team holding 29 API documents in one shape has a convention, and a thirtieth in another
shape costs them more than the time it saved.

---

## `atk:breakdown`

**Produces.** Tasks with one deliverable each, an owner, a dependency graph with the critical path
marked, parallel lanes that declare the files they own, and a definition of done per task.

**Use when.** Before a sprint, or whenever work must be split across several people.

**Do not use when.** One person will do the whole thing in a day.

**The habit that matters.** Two parallel lanes may not own the same file, migration sequence, or
shared config. Where they must, the skill serializes them and says so, which is what prevents the
merge conflict nobody planned for.

---

## `atk:convention`

**Produces.** The team's conventions derived from its own code and git history, each rule classified
as `ENFORCED` by tooling, `REVIEWED` by a human, or `ASPIRATIONAL`, plus the tooling that could
enforce the ones currently checked by hand. It first names the languages and technologies the
repository is built with, each with the file that proves it, and groups the rules under them. A
project with nothing written gets `docs/standards/`: one document per technology and an `index.md`
carrying the review checklist. Where one technology does different jobs in different layers of the
profile, TypeScript in a client and in a server for instance, the rules that differ go to
`docs/standards/<layer>/<tech>.md`; the layers are the project's own, never a fixed backend,
frontend and mobile. A team that already keeps standards documents gets that
classification written into the set it has, in the shape it already uses: `docs/standards/` and
`docs/conventions.md` are the kit's defaults, not addresses every project has to move to. Where the project has no
`CONTRIBUTING.md`, pull request template or `CODEOWNERS`, it offers to draft them and writes only
the ones you pick; `--scaffold` offers them without a full derivation pass. A file you already have
is left alone, except under `--sync`, which shows what the checklist or the owner list has fallen
behind and offers that change. `--audit` also reports the sources behind the proposals: which are
gone, which changed since a person last checked them, and which proposals nobody has approved yet;
`--sync` offers what a changed source would change, and turns a gone one into an open question.

**Use when.** There is no written convention, the written one no longer matches the code, reviews
keep repeating the same comment, or the repository has no `CONTRIBUTING.md`, pull request template
or `CODEOWNERS`.

**Do not use when.** You want a style guide applied to the project without anyone approving it.
Under `--suggest` the skill proposes rules from a list of published standards for the detected
stack, with a link to each source and never a copy of its text, and every one of them waits in a
proposals section until the Tech Lead adopts it. What the code shows and what a guide recommends
stay apart.

**The habit that matters.** The `ASPIRATIONAL` bucket. A rule nobody enforces is named as such
rather than left to look like policy. The `REVIEWED` rules are written in the record format from
`plugins/atk/shared/review-checklist.md`, which is what lets `atk:review` cite them by ID.

---

## `atk:plan`

**Produces.** What the code does today with file paths, phases that each end in something a reviewer
can look at, steps inside a phase that each leave the tree working, what every step touches and how
it is checked, what is deliberately out of scope, and what is still unclear with the name of whoever
must answer.

**Use when.** Before starting work large enough to need stages, or when picking up something
somebody else designed and the steps are not obvious. `--review` points the same reading at a plan
that is already written, including one in a pull request, and writes a report to
`docs/derived/reviews/plan-<slug>-<YYMMDD-HHMM>.md` instead of a plan; `--comment` posts its results on the
pull request that carries the plan, shown first and posted on a yes. `--challenge` puts one agent per
lens over the written plan: stopping halfway, assumptions, scope, and security when the plan crosses
a trust boundary. Each kept objection is answered `Changed` or `Open` in the plan, and a scope
objection never removes a step; it becomes an open question for whoever owns the request. Without
the flag, the skill still says at hand-off whether a challenge is worth running, and why.
`<plan-path> --answer` records the answers to the plan's open questions, each with who answered and
when, edits only the phases an answer changes, reads the plan back again, and says once more whether
a challenge is worth running, since an answer can bring a migration with it.

**Do not use when.** The work has to be shared across several people, which is `atk:breakdown`; or
it is one change in one file, where the plan costs more than the work. Reviewing the code that came
out of a plan is `atk:review`.

**The habit that matters.** A phase that cannot end in something reviewable is not a phase, it is a
pause. Steps are ordered so the tree still works at every boundary, which is what makes it safe to
stop halfway. And the plan is read back before it is handed over: every path it cites is opened,
every library it assumes is confirmed from the repository, a claim about how existing code behaves
is traced from entry point to target, every consumer of what the plan changes is counted and
listed, and what none of that can settle becomes an open question with a name rather than quietly
disappearing. A correction made on the way is then searched for in every plan file, not only the
one it was made in.

---

## `atk:implement`

**Produces.** The code, plus an implementation record that becomes the pull request body: what
changed and why, which plan steps it covers, the command run for each layer with its output, what
the clean-up step changed, and what was deliberately left undone. While it runs, a progress log under
`docs/derived/implement/` records each review round, and each step when there is no plan, so a run
that ends early can be resumed.

**Use when.** A ticket, a plan, or a described requirement is ready to be built, and the question
left is how to build it rather than what to build.

**Do not use when.** The requirement is still unclear (`atk:intake`), or the work is diagnosing a
defect (`atk:fix`).

**The habit that matters.** The plan gate has three settings rather than two. A small change goes
straight to code. A medium one calls `atk:plan`, confirms in a sentence, and carries on. Only a
change that touches a schema, a public contract, several services, or an open architecture decision
stops for a person to approve. Drafting a list of steps needs no approver; deciding the architecture
does.

Once the verification is green, the change goes through the host's code clean-up capability,
`/simplify` in Claude Code, before the review is called: a reviewer should spend their round on
behavior, not on duplication the author could have removed. On a harness without that capability the
record says so rather than leaving the step invisible.

A `BLOCKING` finding the author disputes keeps its severity and stops the work at the commit: the
change is committed locally through `atk:git`, and nothing is pushed or opened until the Tech Lead
answers. The user is told so in plain words rather than asked whether to push. The second review
after a round of fixes covers the fixes and what they reach, not only the round that raised the
finding. Before that call, only the checks covering what the fixes changed are run again, then the
CI gate once, rather than the whole verification from the start. When the review loop comes out
clean, the person is asked in the chat whether to run `atk:verify` now; nothing runs before the yes,
and the record says what was answered and by whom.

---

## `atk:fix`

**Produces.** The failure captured verbatim, the spec the bug was logged against found and quoted,
the cause proven rather than guessed, a check that the current behavior is not a decision somebody
made on purpose, or two recorded decisions that disagree, the smallest change that removes the
cause, verification by layer, the team review called on that change with what it blocks on fixed,
and a report saying what was checked and what was not. While it runs,
a progress log under `docs/derived/fix/` records each hypothesis proved or ruled out, so a resumed
run neither repeats them nor resets its count of three.

**Use when.** A bug report, a failing test, a broken endpoint or screen, something that works but is
too slow, or an investigation that has to end in an explanation rather than a guess. Slowness is
measured before and after, and a change stays only when it is clearly faster.

**Do not use when.** Production is down right now: `atk:incident` runs the response, and this skill
fits inside it. Or nothing is broken and the code is merely unpleasant, which is not a defect.

**The habit that matters.** No file changes before the cause is proven, and the proving itself has a
ceiling: three ruled-out hypotheses, then the skill stops and hands the investigation to a person by
name, because what is left after three is usually somebody's knowledge rather than another search.
`--investigate-only` exists because the explanation is often the whole deliverable, and stopping
there is a valid result rather than an unfinished one. The clean-up step that follows verification
is narrower here than anywhere else in the kit: it covers the lines the fix touched and nothing
beside them, because a fix carrying a tidy-up of the surrounding file cannot be reverted cleanly.
Then `atk:review` reads the diff the way `atk:implement` has it read, because verification asks
whether the fix works and only a review asks what the fix newly claims, such as a sentence in a
reference document one branch of the code does not honour yet. `--no-review` skips the call and
leaves a line in the report naming who must review. A fix to a rule an agent follows takes the
narrowest of three forms: correct the false sentence, remove a clause that guesses at a state the
default of rule 5 in `shared/team-roles.md` already answers, or add a rule. A false sentence that is
itself such a guess is removed rather than rewritten, and removing applies only to the kit's own
rules, which are the ones rule 5 governs. A rule is added only when the first two cannot remove the
finding, or when the case is one of the five consequences a review never lowers. The report names
the form, so a fix never adopts a review's suggested rule without weighing the states that rule
opens in turn.

Every report that verifies a fix carries a before-and-after section: per fixed behaviour, the input,
what the original code did and what the fix does, in the same form, with the system's own output
quoted verbatim below the table and one pair repeated in `In short`. A red test turning green proves
the cause to a reviewer who reads code; the pair shows the change to the person who asked for it.
When the symptom is runtime output, the skill keeps a sample of the original code's output before
changing anything, from a local stack that is already running, masked and with synthetic values. A
build error takes the compiler's output as its pair, and a row with neither says why. When the
review loop comes out clean, the person is asked in the chat whether to run `atk:verify`, rather
than the skill deciding it is not needed.

`--findings`, on a pull request URL or a local review report, turns the run into a triage of an
`atk:review`. It calls `atk:catchup` for the plain explanation, walks the findings with their author
one at a time, and records each answer as fixed, deferred, declined or disputed, the four kinds the
next review reads back; "wait on a person" is posted as deferred with that person and the question.
It drafts a reply for each thread and posts it on a yes, a `fixed` one only after the push, and
fixes the findings the author chose on the pull request's own branch, opening no second pull
request. The fix report is always written, with a Findings answered section, even when nothing was
fixed.

---

## `atk:verify`

**Produces.** The application started the way this project starts it, exercised with real requests,
side effects asserted in the data rather than in a status code, screens compared against the design
when `--ui` is passed, and a report naming what was proven and what was not. While it runs, a
progress log under `docs/derived/verify/` records each round, so a resumed run counts the rounds
already spent against its ceiling of three.

**Use when.** The suite is green and nobody has yet seen the feature work, before handing a ticket to
QA, or before a release goes out. With `--env`, to check or reproduce one ticket on a deployed
development or staging environment.

**Do not use when.** The profile has no `Verify` section saying how to start the application and how
to confirm a side effect, for a run without `--env`. The skill stops rather than guess a start
command, because a guessed command that exits zero reads as proof. Or there is an approved cases file
to execute on a deployed environment and record for the QA lead: that is `atk:run-cases`.

**The habit that matters.** A 200 is not a result. The skill asserts the row, the file, or the
message the request was supposed to produce. It also stops after three rounds and escalates to a
named person, rather than patching until something passes. Code its rounds changed is tidied and the
failing case re-run before the change is closed, because a fix made at the end of a long run is
still a change somebody has to review.

Before anything starts, it checks that the local data store matches the branch, and a mismatch
stops the run with a question rather than a migration, because another worktree may be running
against the same database. A database holding another branch's migrations is never migrated from
the run, and one the run did not create is backed up, with its restore command in the report,
before any preparation writes to it. What it writes into a cache or bucket other sessions read is removed by
name at the end, and the report carries how many entries it listed before the first request, after
the last, and after the removal. A mail catcher it reads a login code from is shared as well: it
reads the message that arrived after its own request and deletes nothing, since a message another
session waits for cannot be sent again. A case that would write to a
database other sessions use waits for an answer first, because no listing can say which rows were
this run's. A start that fails for missing configuration stops with a question too: the run never
fills in values of its own, not even from the project's example file.

Where the change touches the app's directory in the profile's optional `App` line, the run also
drives the app on an Android device. It checks that the build's backend is this machine before
anything starts, boots an emulator when the person chooses one, builds and installs the change, walks the
acceptance criterion through the harness's device automation, and asserts the side effect in the
local stack as for any request. A real device is used only when the person names it, holds test
accounts only, and says yes to the install; it reaches the local stack through a port reverse over
USB, which the run removes at the end, or, on the person's yes, through this machine's address on
the local network, which the report writes by its kind rather than as the address. Cleanup shuts down only an emulator this run booted and never
uninstalls from a real device. Without device automation the stack and the request checks still
run, and the report lists the app's criteria as not exercised.

A defect that shows as a sequence of steps on a screen is recorded on a proposal the person can
turn down: a video and a Playwright trace in a browser, a screen recording on a device, with the
text steps written whatever else is chosen. Only the reproduction is recorded, login comes before
it, and the recording stays in an ignored directory rather than beside the committed report.

`--baseline [ref]` shows what a change did rather than only that it works. The same cases run first
on a temporary worktree at `<ref>`, by default the commit a fix started from or the merge-base with the main branch, then on the
working tree, one side at a time, never over the person's tree. Each case is reported as a pair with
the lines each side printed, and scored: wrong before and right now proves the change, right on both
is a control. The questions the baseline needs, the ignored files the start command reads and the
log settings, come from two optional profile lines, `Start needs` and `Evidence log`, or are asked
once at the start rather than in the middle of the run. The local-only check runs inside the
worktree too, and the report carries both commits and the five cleanup outputs. A screen defect is
recorded on both sides and the two recordings are linked side by side.

`--env <name|url>` takes one ticket to a deployed environment that is not production, under the same
safety rules `atk:run-cases` obeys, read from one shared file: production and the local stack
refused, no change to data the run did not create, no wrong credential submitted, the lock threshold,
credentials used and never written. It needs no test plan: without one it asks the environment's
name, kind, URL, owner and when it is up. It starts nothing, writes no fixture and runs no round of
fix and retry, since a fix is seen there only once the team deploys it. The case as run is quoted
from the ticket and its precondition is built from the code first; a side effect is asserted only
through read access the person grants, and a step only a person can take, a database write among
them, waits for that person's word. The outcome is reproduced, not reproduced, `fix not deployed`,
or `blocked: environment unavailable`, and the output is a verification report, never a run record.
After the fix is deployed, `--env --baseline <that report>` gives the before-and-after pair.

---

## `atk:review`

**Produces.** A review report at `docs/derived/reviews/<pr>-<YYMMDD-HHMM>.md`, written on every run,
`<pr>` replaced by what was reviewed when the target is not a pull request, and a summary in the
session that says how many findings there are at each severity, names the blocking ones, points at
the file, and gives the line `/atk:catchup <report path>` that explains each finding in plain words.
The findings are ranked `BLOCKING`, `SHOULD FIX`, and `NIT`, each citing a line, stating the failure
it causes, and suggesting a concrete change. The report keeps every finding that survived
verification; the session summary and the inline comments carry at most ten, or twenty under
`--strict`, with the blocking ones never cut. Each one carries an identifier prefixed by its
severity, `B1`, `S1`, `N1`, which is what lets a team name a single finding in a stand-up or a pull
request thread, and a second review of the same pull request reads the first report, or the summary
the first posted on the pull request, to keep those identifiers pointing at the same findings. It
reads the author's replies on the thread too: a finding the author deferred, declined or disputed
gets no new inline comment, the summary answers it visibly with why it is closed or kept, and new
evidence against the answer goes into that finding's existing thread. A person who reviews a target
that already has a report is asked first which scope to read, what changed since the head that
report records or the whole change, and the report names the scope and the newest review that read
the whole change, so a verdict on a delta never reads as covering more than it opened; the review
and fix loop of `atk:implement` and `atk:fix` names its first report and is asked nothing. The
requirement is read where the profile says the spec lives, ticket comments included, and a decision
recorded there outranks an acceptance list the author wrote into the pull request. The report has a
fixed shape rather than one rebuilt per run, and it carries no score of any kind, because the
reviewer is not the approver. With or without findings, it tells the approver two things before the
merge, under `If this goes wrong`: whether reverting the change is enough, a mail already sent being
the case where it is not, and who finds out when it fails. The section carries no risk level, raises
no finding and blocks nothing, and a posted summary shows it uncollapsed. `--out` moves the file,
`--comment` posts the findings as inline PR comments, with one summary comment that lists every
finding the review kept and every open question, collapsed, so a reader of the pull request reaches
every finding without the report, and closes with `/atk:catchup <pr-url> --findings` for one who
wants each explained. Nothing is posted until the summary has reached the session as a message and
the person has said yes to a question that names the head reviewed, and nothing is posted when the
pull request's head has moved since: the review of what changed is offered instead. The review is
posted as an approval only when the person asks for that approval, with no open blocking finding,
its body listing the rest as follow-ups; merging stays with `atk:git`. A target written
`<base>...<branch>` is reviewed against that base rather than one the review resolves, which is how
a branch stacked on another unpushed branch is reviewed without its predecessor's commits.

**Use when.** Before approving a pull request, or when a review needs a second opinion.

**Do not use when.** You want the code fixed rather than reviewed, you want the requirement itself
questioned (`atk:intake --review`), or what you want read is a plan rather than a change, which is
`atk:plan --review`: a plan is checked against the repository it assumes, not against a diff. A cases
file is `atk:qa --review`, which checks the cases against their sources.

**The habit that matters.** It starts from what the change was supposed to do, not from the diff,
and it separates blocking defects from preferences, which is what makes a review feel fair. A
convention finding quotes the rule and cites its ID, so the author can dispute the rule rather than
the reviewer. A finding whose fix would reverse a decision the plan or a design records keeps its
severity and names the decision and the person who made it, because reopening it is theirs.

Nothing reaches the list unverified. A finding is confirmed when the input that triggers it can be
named, and plausible when the mechanism is real but the trigger depends on timing, environment, or
configuration; a plausible one carries the single check that would settle it, which is what lets the
author close it in a minute. A candidate is dropped only on something the code shows, or on the
default of rule 5 handling its state, listed and counted, never for being unlikely, because the second habit is what keeps races and rare-path failures in a review
instead of in production. Once that list exists, one more pass reads the diff looking only for what
is not on it, and for the other places in the diff that repeat a finding already on it, and comes
back empty rather than padded when there is nothing new. Where the cap cuts what the summary and the
comments carry, correctness outranks convention and readability, and the review says how many
findings are in the report alone and at what severity.

A finding on a rule written for an agent, a skill, a shared file, a prompt, also carries a reach:
`ordinary` when the people who follow that rule, the kit's teams for a kit file and the project's
team or its end users for a project's file, meet its trigger in normal work, `edge` when they do
not. An `edge` finding is a `NIT`, unless it would let a role's decision be taken without its owner,
expose a secret or a person's data, act past a person's consent, lose history or someone's
uncommitted work, or break a public contract; those five keep their full weight whatever the reach,
and so does one the reviewer cannot tell apart from them. On the kit's own rules, a state no
rule covers is not a finding at all when the kit's default for it, say so, ask the person who owns
the answer, record an open question in their name when they are not in the session, stop when
nobody can be asked, already gives the right answer. Code takes no reach and keeps the ranking
above. Without
this, every gap a careful reader can name became a `SHOULD FIX`, every fix a new rule, and every new
rule the next round's findings.

The review runs as nine rounds, one job each, so no pass has to hold every concern at once and none
of them skips the same ground for the same reason. Every round runs once by default. A change of
500 changed lines or fewer runs all nine in one fresh reviewer agent that carries nothing of the
session that wrote the change and returns only its summary; a larger one gives the rounds agents of
their own, seven at most. On a harness that cannot spawn agents they run in the session, and the
report says the reviewer shared the author's context.
`--parallel <N>` asks for a deeper pass at any size: a round that has to go looking runs N copies,
each of its findings carries how many copies raised it, and a finding only one copy raised is
checked against the code before it is reported. A round that only checks the diff against a list
that already exists runs once either way. Several copies agreeing is still one model's work, never
a stand-in for the colleague who approves.

---

## `atk:qa`

**Produces.** A master test plan for the project, a test plan per feature with entry and exit
criteria, test cases traced to acceptance criteria,
negative and boundary coverage, and a regression matrix that justifies each entry with a shared
module, table, or endpoint.

**Use when.** A project starts testing, a feature reaches QA, a release needs a regression pass, or there are no written cases.
Migration, rollback, rollout and performance cases come from the design. Under `Contract: first`
expected values come from the reference documents in `docs/api/`, `docs/database/` and
`docs/features/`, so cases can be written before the code exists; under `code`, from the design for
what the change alters and from the reference documents for what it leaves alone.

`--master` writes the project's master test plan, `docs/qa/master-test-plan.md`, once when testing
starts: the test levels, test types, environments, compatibility, default exit criteria and defect
severity, which the project decides once rather than per feature: the PM the exit criteria and
the severity, the Tech Lead the environments. The name follows IEEE
829 and the ISTQB glossary; ISO/IEC/IEEE 29119 calls it the project test plan. A feature's plan then
holds its scope, its regression and its entry and exit criteria, and only where it differs from the master
plan, so the PM is asked for a severity scale once and an environment URL changes in one file. A
project with no master plan still gets a feature plan, which carries those sections itself as before.

Negative and boundary cases come from walking each criterion through ten dimensions, actor, input,
quantity, state, timing, failure, environment, data, integration, and rules, and a dimension that
gives no case is skipped with the assumption that makes it irrelevant. Named techniques, boundary
values, equivalence classes, decision tables, state transitions and pairwise, decide how many cases
each dimension gives, and a value no source states is marked `[ASSUMPTION]` and becomes a question.
A checklist of eighteen common components, input, date, table, pagination, search, dialog, upload,
import, sign-in, permission and more, adds the viewpoints those components tend to get wrong; a team
that keeps its own checklist, a company one included, uses that instead.

Cases follow a fixed template: the sections `ACCESSING`, `GUI` and `FUNCTION`, a testcase type, a
source for every expected result, an ID never reused, and empty execution columns, with a CSV export
that opens in a spreadsheet with each step on its own line. `GUI` cases take their text from the
screen spec in `docs/screens/`, or from the design when there is none. A feature delivered on more
than one client may fill an optional `Platform` column, `Web`, `Android` or `iOS`, for a case that
holds on one platform alone; an empty cell, or a file without the column, means every client. A team
that already has its own template or company form keeps it.

When a requirement, a reference document, a screen spec, or a design changes, `--update` brings the
cases file level with it instead of writing it again: new cases take new IDs, changed cases are
rewritten with their execution cells cleared, removed ones are struck through, and no ID is ever
reused. Once the file has been approved, a change to an existing case becomes a question for the
approver rather than an edit.

After the team has executed the cases, `--record` turns the results the testers give into a run record
under `docs/records/test-runs/`, with a summary against the plan's exit criteria and one defect section
per failed case, written so `atk:fix` can start from it. `--bug` raises the defects the person picks
as issues on the tracker, never a security defect on a public one, and `--retest <issue>` (or
`<run-path>#D<n>` where there is no tracker) records a narrow run of the fixed case and the cases
the fix touched, offering the verdict as a comment on the issue. Credentials, secrets, real personal
data and production data a tester pastes are redacted before the record is written, and each record's
file name carries the time, so a second run never overwrites the first. The skill never marks a
result itself, and never closes an issue.

`--review <cases-path>` is the second person's read before a cases file is approved: the BrSE/BA or
the QA lead checks structure, classification, traceability, the dimension walk, sources, technique, checklist coverage,
clarity, assumptions, priority, and test data, and gets findings at `BLOCKING`, `SHOULD FIX`, or `NIT`
in a report under `docs/derived/reviews/`. It edits nothing, so the author fixes and the approver
decides.

**Do not use when.** You want automated test code written. This produces the plan a person executes
and a developer can automate from. Executing the cases with an agent on a deployed environment is
`atk:run-cases`, whose record this skill's `--bug` and `--retest` read.

**The habit that matters.** Traceability runs both ways, so an untested criterion and an untraced
case are both visible.

---

## `atk:run-cases`

**Produces.** A run record under `docs/records/test-runs/`, in the shape `atk:qa --record` writes,
holding only the results the agent observed while it executed the approved cases on a deployed DEV or
staging environment, with a defect per failure and the screenshots beside the record. Behind it, a
triage report and a run log under `docs/derived/run-cases/`.

**Use when.** The cases file is approved, a non-production environment is deployed, and the team
wants the mechanical part of a regression pass run by the agent rather than clicked through by hand.
`--dry-run` stops after the triage and the scope question, sending nothing to the environment.

The run has one client, chosen with the target: the browser, or an app on an Android device that the
person brings running with the build installed. On a device the build must point at the confirmed
row, the run never boots, installs or uninstalls anything, it clears the app's data only on an
emulator with the clear command of the profile's `App` line, and a case whose `Platform` names
another client is skipped. A cases file covering a web app and a mobile app is run once per client,
each run writing its own record.

**Do not use when.** The work is one ticket to check or reproduce, locally or on a deployed
environment, with no cases file and no run record: that is `atk:verify`, with `--env` on a deployed
one, the developer's check. A local target is refused here for the same reason. Or a tester already executed the cases and has the results: that is
`atk:qa --record`. The skill refuses production outright, and a test plan row with no named owner
stops it before the first request.

**The habit that matters.** It decides what it can run honestly before running anything. Every case is
triaged as automatable, semi-automatable, manual, or blocked, with the person named who clears any
obstacle the run cannot clear itself, scored against what the run saw on the environment rather than what the case implies, and
the person who started the run sets how many cases this session takes. When the set is larger, the
skill proposes what to cut by priority and that person chooses; it never drops a case itself. A case
that would change data somebody else is using, or that submits wrong credentials, is never automated
at all, whatever its score.

A case is `Passed` only when every part of its expected result was observed in this run; a failure is
re-run once from a clean state before it becomes a defect; what is still unresolved after three rounds
is `Pending` with a reason a person can act on. Cases on offer that the run did not attempt are
deferred: listed, never counted, so the record's shares never mix run and unrun cases. A screenshot
reaches the record only after the person who started the run confirms it carries no real person's
data; the record then waits at `IN REVIEW` for the QA lead, and `atk:qa --bug` reads it like any
tester's record. Where the harness offers no automation for the run's client, browser or device, the
run stops after the scope question and hands the agreed scope to `atk:qa --record`.

A case that fails as a sequence of steps on a screen may also be recorded, a video and a Playwright
trace in a browser or a screen recording on a device, for the current state only, since a deployed
environment cannot run the original code. On any environment but development the run first asks whether
its data is real and may be recorded, and a trace and a saved login state, which hold the session
cookies and any HTTP Basic password, are kept only on a yes to a question that says so; on a no
only the video is kept. A recording stays in an ignored directory, is watched and
confirmed by the person who started the run before the defect links it, and is never committed.

---

## `atk:security`

**Produces.** A security record: the assets, actors, entry points and trust boundaries in scope, the
project's own dependency audit, a secret scan over tracked files, a history scan over every ref and a
supply-chain scan of the CI workflows, manifests and lockfiles, each of the last two by a script the
skill carries, the six STRIDE questions asked
at every boundary and mapped to the current edition of the OWASP Top 10, each finding traced from entry point to impact,
the candidates ruled out with the line that rules them out, a checklist answered item by item, and a
residual risk table. With `--threat-model`, the threat model of a feature, kept current in
`docs/security/`.

Before it looks for a finding, the skill names the controls the project already applies to every
request, each with its `path:line` and the narrow gap it leaves, and every verdict says which of them
it checked and why it does not cover the case. A vulnerable dependency counts as shipped when the
production dependency tree of a deployable holds it, not when the audit tool's development flag
says so. A package with a malicious-package advisory is Critical wherever it sits in the lockfile,
and every credential on the machines that installed it is treated as exposed. The supply-chain scan
reports candidates, an action not pinned to a commit, a `pull_request_target` workflow that checks
out the pull request, an extra package index, a name one or two letters from a popular package, and
the skill judges each against what the workflow or the install can reach.

Each finding says who can reach it, from anonymous to only under a second flaw, beside its severity,
and carries a title that names the weakness and the feature with nothing copied from the code, the
title a ticket takes. A `PLAUSIBLE` finding says which half of its path was traced. Findings that
together reach an impact none reaches alone are drawn as a chain, ranked on its own while each
finding keeps its severity.

With `--delivery`, the skill checks a repository before it is handed to a client, who receives its
whole history. It proposes the company's domains from the commit identities and the remote, asks the
repository's owner to confirm them, and runs the history scan for staff emails and internal hosts as
well as secrets and credential files. The answer is `READY` or `NOT READY`, with each open item and
who has to answer it, and the owner's options, rotating first, a fresh history, a rewrite, mapping
identities, listed and none of them run. The report goes to `docs/derived/security/delivery/`, in a
directory git is confirmed to ignore, because a list of what leaks must not be delivered with the
leak; the full emails and hosts are in a detail file beside it that the session never opens.

**Use when.** A release touches authentication, personal data, payments, or an external integration;
a client or the company hands over a security checklist to fill; a design needs its threats
written down before anyone builds it; or a repository is about to be delivered to a client
(`--delivery`). `--checklist <path>` answers the supplied checklist with its own IDs and wording, so
the answers paste back into the sheet it came from.

**Do not use when.** You want the finding fixed, which is `atk:fix` or `atk:implement`, or a deployed
environment tested from outside, which is work for whoever the client authorises to do it. The skill
reads code and runs the project's own tools; it never probes a system it does not run locally.

**The habit that matters.** A finding names the path from an entry point to an impact, or it is a
worry, not a finding. The skill never fills the `Accepted by` cell of a risk that ships unfixed:
accepting a risk is a compliance call, and it belongs to the PM, or to the client where the contract
says so.

---

## `atk:git`

**Produces.** The branch, the commits, and the pull request. The diff is read before anything is
staged, what is staged is scanned for credentials and private data, the change is split so each
commit reverts on its own, and push, pull request and merge each wait for a yes given for that
action. Where the project keeps a pull request template, that template is the shape of the body and
the artifact fills it, with only the checklist items this run verified ticked. Once the pull request
is open, the record's left-for-later items and carried-forward findings are offered as issues in one
list, after a search of the open ones, and only the items a person names are created.

**Use when.** A skill or a person has finished and verified a piece of work and it needs to reach the
repository. Also when a branch has fallen behind its base, when a conflict is in the way, or when a
stack of dependent pull requests needs moving. With `--draft`, the pull request opens as a draft.

**Do not use when.** The work is not finished. This skill decides nothing about whether it is: that
belongs to whoever did it. For a single ad-hoc command, the host agent is faster.

**The habit that matters.** It never stages what it has not read, and a credential in the staged diff
stops the whole run rather than being reported and committed around. A merge happens only for a pull
request a person named, on that run, and only after a gate that refuses on a conflict, a failing
check, a requested change, or a draft, saying which of the four refused it. A change touching more than one
repository runs the same sequence once per repository, in the order that keeps a submodule pointer
from naming a commit nobody can fetch, and asks for each push, pull request and merge by the name of
the repository it belongs to. A branch that has moved apart from its remote is established as such
before the push is offered rather than discovered when the remote refuses it, and a pull request
already open keeps the body its reviewer last read, with this run's evidence arriving as a comment.

---

## `atk:release`

**Produces.** A change list from the commit range, internal and client-facing notes kept separate,
migrations with reversibility and downtime stated, a three-phase checklist with an owner per step,
a rollback plan, and recorded sign-offs. The licenses of the dependencies the release ships are
checked against the allowlist the project's CI already enforces: a policy that cannot be found stops
the check rather than passing it, and a license nobody can name never passes.

**Use when.** Cutting a version, deploying to staging or production, or writing notes for a client.

**Do not use when.** You want the deployment executed. The pipeline and SRE do that.

**The habit that matters.** The rollback trigger, steps, and the person who may call it are written
before the deploy, not improvised during it.

---

## `atk:incident`

**Produces.** During an incident: a named commander, a severity, and a timestamped timeline.
Afterwards: a root cause supported by evidence with rejected hypotheses listed, the detection gap,
a blameless postmortem, follow-up actions with owners and dates, and the runbook.

**Use when.** An outage is happening, has just ended, or a failure mode keeps recurring.

**Do not use when.** You want the bug found and fixed. That is debugging work; this skill structures
the response around it.

**The habit that matters.** Blameless is enforced mechanically: no sentence may name a person as the
cause, and every follow-up action needs an owner and a date or it does not go in the document.

---

## `atk:retro`

**Produces.** Last retro's actions verified with evidence, sprint data from the tracker, git, and CI,
team statements kept separate from that data, at most three new actions with owners and dates, and
the status report for an internal or client audience.

**Use when.** End of a sprint, milestone, or phase, and when a status report is due.

**Do not use when.** You want an individual assessed. The skill will not produce it.

**What it asks for.** A sprint number is a name, not a date range. Where the tracker does not store
the sprint's start and end, the skill asks for the window before gathering anything, rather than
inferring one and recomputing every number once the inference turns out wrong. A metric the tracker
cannot produce, such as committed versus completed on a board that keeps no history of field
changes, appears as a named substitute that says what it measures instead.

**The habit that matters.** It opens with whether the last retro's actions happened. A team that
never closes its actions does not need another list of them.

---

## `atk:onboard`

**Produces.** Setup steps derived from the repository and marked `UNVERIFIED` where they could not be
checked, an access list naming who grants what and whether it blocks day one, a code map by owner,
the team's working agreements, and a first week ending in the real, reviewed contribution the
joiner's role makes, which differs per role and is listed in `plugins/atk/skills/onboard/references/roles.md`.
One document per role. A run that finds the repository wrong about its own setup leaves a second
file too, a defect report for whoever owns the broken script.

**Use when.** Someone joins, moves between teams, or returns after a long absence.

**Do not use when.** You want business domain training. That belongs in the project's domain docs.

**The habit that matters.** No credential ever enters either document, only its location and who
grants it; and a setup step that cannot be verified says so instead of pretending. A starter task the
tracker cannot supply, because nobody could reach it, is left as a named person's to pick rather
than invented or quietly dropped.

---

## `atk:handover`

**Produces.** An inventory of in-flight work with its true state rather than its ticket state, the
decisions whose reasons are not in the code, the traps, an access and duty transfer plan, contacts,
open questions, and a validation checklist the receiver signs.

**Use when.** A member leaves or rotates, a phase ends, a vendor hands to a client, or someone is
about to be away for a long time.

**Do not use when.** The receiver is new to the project entirely; run `atk:onboard` first, then this.
Checking a repository's history for secrets, staff emails and internal hosts before it goes to a
client is `atk:security --delivery`.

**The habit that matters.** The receiver is the approver. A handover is accepted by the person taking
it, never declared complete by the person leaving.

---

## `atkx:skill-eval`

**Produces.** A report in the session: one composite score with a grade at the top, then a section
per dimension with its own figures. The static check covers structure, metadata, size, credentials,
and a security gate for what the skill does: a network call to a host its `SKILL.md` does not name,
a download run as code, an instruction that switches off a safety check, a script nobody can read.
The project conventions group checks the rules the skill's own repository wrote down about skills,
each cited by `file:line`. Without trigger measurement the score is labelled as such and carries no
grade, and any credential or gate failure makes the grade F. `--trigger`, on Claude Code only, runs
each trigger case in child sessions and names the skill each one reached, after showing how many
sessions it will start and getting a yes. It refuses a skill that fails the security gate. A plugin
skill loads with the processes its plugin registers, hooks, monitors, LSP and MCP servers, which
start in those sessions as after an install, so the plugin's code is shown in full first and the run
starts only once the person has read it and said yes.
`--draft-cases` drafts trigger cases into a temporary file and writes them into the skill only on a
yes; `--review` walks a run of the skill earlier in the conversation against its steps, noting where
it improvised and what work served no step, and ranks each deviation by severity, in a section of
its own that is never scored; `--out` saves the report, and without it the skill asks after printing
whether to save one. When NVIDIA SkillEvaluator is installed, the static check offers its keyless
Tier 1 checks and reports them as a group of their own, outside the score; when it is not, one line
says so and every other check runs.

**Use when.** A skill is about to be shared or installed, its description has just changed, or it
keeps firing on requests that belong to another skill.

**Do not use when.** You want the skill changed, which its author does from the report; you want a
correction kept as your team's rule, which is `atk:tailor`; or the thing to read is a pull request,
which is `atk:review`.

**The habit that matters.** It reads and never runs. A script inside the evaluated skill is read as
text, a link leaving the skill is reported without opening its target, and nothing in the skill
changes. The security gate is a list of patterns, so a clean gate means none of the listed forms was
found, not that the skill is safe; a skill from a source you do not trust is still read before it is
installed.

---

## `atkx:doc-audit`

**Produces.** A report under `docs/derived/doc-audit/`, ignored by git: every checkable claim of the
documents audited with its line and exactly one verdict, `CORRECT` or `WRONG` with the `path:line`
or quoted line that settles it, or `UNVERIFIABLE` with the source that would settle it and the
person, by name, who must answer. Every `WRONG` verdict and a sample of the `CORRECT` ones are read
again by an agent that never saw the first one's reasoning, and the report prints how many were
overturned. Contradictions inside a document and between documents are listed apart from the
verdicts. Given a directory, a cheap pass that reads no code checks every citation with a script,
looks for contradictions inside each document, and ranks them, with mirrors and records left out;
a citation by name, `path#name`, is checked in its file and counts as precise as one by line;
the person picks which get the full audit, shown a cost range: from the two pilots on a first run,
and from the project's earlier reports after that. `--cheap` stops after that ranking. `--red-team`
adds objections from agents reading the document cold, for what no source can settle; `--source`
names the requirement sources an intent claim is checked against; `--code` names the code root when
it is not the repository's; `--out` writes the report elsewhere, still where git ignores it.

**Use when.** A document an agent or a person wrote is about to be trusted, by a tester writing cases
from it or a developer building against it, and nobody has checked it against the code; or a
directory of documents has grown faster than anyone could read it.

**Do not use when.** You want the document corrected, which its owner does from the report, or
`atk:spec` for the reference documents it keeps; you want a document explained, which is
`atk:catchup`; or the thing to read is a pull request, which is `atk:review`.

**The habit that matters.** A verdict carries its evidence or it is not a verdict. A second agent
re-reading the same text has nothing to compare it with, so every claim is checked against the line
that decides it, and a claim nothing in reach decides is named as such, with the person who can.

---

## `atkx:request-audit`

**Produces.** A report under `docs/derived/request-audit/`, ignored by git: per page, and per moment,
load, idle and each action measured, a table of the APIs asked for, with how often, on what period,
how large the answers were and how long they took. Each sign of waste, a loop, two loops on one API, the
same address asked twice, calls one after another, a request per key, is traced to the line that makes
the call when the source is there, and gets one proposal, cut, merge, split or keep, with its evidence,
its saving and its cost. `--action` measures an action, `--baseline` compares with an earlier run and
refuses when the conditions differ, and `--har` counts a recording where the harness has no browser. When
the page asks on a period and the project has browser tests, the report ends with limits for a request
budget test.

**Use when.** A dashboard, a chat, a shop or an admin page seems to call its API too much, a server is
busy while nobody does anything, or a refresh period was changed and you want the difference counted.

**Do not use when.** The page is slow to load, which is a page-speed audit's work, outside this kit; the
thing to check is a diff, which is `atk:review`, or whether a change works, which is `atk:verify`; or you
want the change made, which is `atk:plan` and `atk:implement`. A blog or a landing page gets a few lines
saying it asks for nothing.

**The habit that matters.** A count that is short says so. A browser's list of requests stops at 250
entries without a word and is lost when the page reloads, so the skill counts past the first, notices
the second, and never reports a page it lost sight of as one that asks nothing. And a count is not a
cost: twelve heavy reads can weigh more than sixty light ones.

---

## Adopting the kit

Start with the stage that hurts. Seven common entry points:

- Not sure where to start: `atk:help`, which reads the project and names one skill.
- Requests arrive unclear: `atk:intake`, then `atk:qa` once criteria exist.
- Reviews are inconsistent: `atk:convention`, then `atk:review` against it.
- Knowledge keeps walking out the door: `atk:handover` and `atk:onboard`.
- Bugs come back because the cause was never found: `atk:fix`.
- Features reach QA having only ever been seen green in CI: `atk:init`, then `atk:verify`.
- A client asks for a security checklist before acceptance: `atk:security --checklist`.

`atk:implement`, `atk:fix` and `atk:verify` want `.atk/profile.md` before they will do anything, and
`atk:plan` produces a better plan with it. Every other skill runs on a fresh clone with nothing set
up.

The artifacts compose, because each skill reads the previous artifact when one exists, but none of
them requires it.
