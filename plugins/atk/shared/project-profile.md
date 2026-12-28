# Project profile

Shared contract for every `atk` skill. Referenced from `skills/<name>/SKILL.md` as
`shared/project-profile.md`, which is `../../shared/project-profile.md` relative to a skill file.

## Two different files

This file lives in the kit and describes the shape of a second file that does not:

| File | Lives in | Written by | Read by |
|------|----------|------------|---------|
| `shared/project-profile.md` | the `atk` kit | the kit maintainer | whoever writes a skill |
| `.atk/profile.md` | the **target project** | `atk:init`, then the team | every skill that needs project facts |

A freshly installed `atk` knows nothing about the project it was installed into, and that is the gap
`.atk/profile.md` closes. The kit ships no profile of that project.

It does keep one of its own. The kit is a project too and runs these skills on itself, so
`.atk/profile.md` sits at the root of the kit repository, above the plugin directory a plugin
install copies, so it stays in the repository and never reaches a user. It describes `aiteamkit` and
nothing else. Nothing reads it for another
project: the citation rule below resolves `.atk/` from the root of the target project, never from
the kit directory.

`.atk/` is not only the profile. `.atk/overrides/<skill>.md` holds instructions a team adds to one
skill, and `shared/project-overrides.md` defines it, including the line between the two files: this
one records what the project **is**, an override records what a skill should **do** differently here.

## Why `.atk/` and not somewhere else

- Not inside the kit, for another project's facts: the plugin directory is read-only and shared
  across every project on the machine, while a profile is true of exactly one project.
- Not under `.claude/`: that ties the file to one harness. `atk` runs on three, and `.atk/` reads
  the same on all of them.
- Not under `docs/`: `docs/` holds artifacts a person reads, per `shared/artifact-paths.md`. A
  profile is data a skill reads. Mixing them makes the docs tree noisy.

The profile is committed, and the whole point is that the next person on the team inherits it.
Two shapes do not reach that: a repository that will not take the file, which the section of that
name below holds, and `workspace`, where the root belongs to no repository at all.

## Where the project root is

The project root is the directory that holds `.atk/`. Every path a skill resolves against the target
project resolves against it: the docs root, the plans directory, and the paths the profile itself
records.

Finding it is a walk rather than an assumption. Start at the working directory and go up until a
`.atk/profile.md` appears, stopping at the home directory or the file system root, whichever comes
first. A repository boundary does not stop the walk, because a project may span several
repositories and the profile then sits above the one the work is in.

The nearest profile wins. A member repository carrying one of its own is read from that file rather
than from the one above it, which is what a team that clones its own repository alone ends up with.

**A profile found above the work is checked before it is used.** Where its shape names member
repositories, the directory the walk started in has to appear in its Repositories table, matched by
path from the project root or by remote. Where it does not, keep walking, and where nothing else
answers, report no profile found and let the three-group rule below take over.

Without that check the walk is proximity and nothing else, and proximity is not membership. Two
unrelated repositories under one directory is the ordinary layout of a developer machine, so a
profile written for one of them would be read as the other's: its docs root, its tracker, its team,
its commands. An artifact would land in a tree belonging to another project, and `atk:git` would be
working in a repository nobody named. A profile whose shape names no members needs no check, because
it sits at the root of the one repository it describes.

## Projects that span several repositories

The `Shape` field of the Project section records which of four a project is. The first two are one
repository, and everything above is already true of them.

| Shape | What it is | Where the profile lives |
|-------|------------|-------------------------|
| `single repo` | One repository, one application | Its root |
| `monorepo` | One repository, several packages | Its root |
| `parent + members` | A repository holding the shared specification and the documents, with the member repositories inside it, each a repository of its own, linked as a submodule or cloned in place | The parent's root |
| `workspace` | A directory holding several repositories and belonging to none of them | The workspace root, where nothing tracks it |

The last two each carry a cost the first two do not, and the cost is said before the profile is
written rather than found afterwards.

**`parent + members`.** The profile is committed in the parent, so whoever clones the parent
inherits it. Whoever clones one member alone inherits nothing: the walk above finds no profile, and
every skill in the Required group below stops for them. That is a real team rather than an edge
case, usually the one that works in its own repository and nowhere else. Two ways out, and the
parent's team decides which: clone the parent, or run `/atk:init` inside the member and keep a
second profile covering that repository alone. The second costs drift, because nothing reconciles
the two files, and Docs, Tracker and Team are the sections that drift first.

**`workspace`.** The root belongs to no repository, so nothing tracks the profile written there. It
cannot be committed, cannot be pushed, and cannot be inherited: it is one file on one machine for
one person. That is the same price as When the repository will not take the file below, arriving
without anybody having chosen it, which is why the run names it before writing instead of after.
What ends it for good is making the workspace root a repository, and that is the team's decision
rather than a skill's.

### What the Repositories table holds

A profile whose shape names member repositories carries a table of them in the Project section: the
name, the path from the project root, the remote, the team that owns it, and how it is linked, which
is `submodule` or `clone`. Those are the two ways detection can tell a member apart, so they are the
two values the column takes. The parent has no row: it is the project root, which every path in the
table is already written from.

**A name in that table is unique.** It is what the Tracker section names a member by and what a
consent question in `skills/git/references/multi-repo.md` names a repository by, so two members
called `frontend` turn "push `frontend`" into a question with two answers. Where two members share a
directory name, disambiguate with the segment above it and use that name everywhere.

That table is also what disambiguates every other path in the profile. A Layers row naming
`backend/` says nothing about whether that is a package of one repository or a repository of its own,
and the table answers it: a path under a member's path belongs to that member, so a change to a file
under it is a change in that member's repository.

A Commands row carries a name rather than a path, so it cannot be matched that way. In a project
whose shape names members, every Commands row and every entry of the Verify section names the
repository it runs from, and `skills/init/references/profile-template.md` holds the column and the
field that carry it. A command with no repository beside it is a command run from wherever the
session happens to be, which in a parent is a directory with no manifest in it, and the failure that
produces reads exactly like a failing test.

`single repo` and `monorepo` carry no such table. A project with one repository has nothing to
disambiguate, and a one-row table is noise.

## When the repository will not take the file

Some projects are not the team's to shape. A client repository may accept no tooling files at all,
and a vendor repository may put every added path through a review that is not worth spending on a
profile. The skills still need the file: the Required group below stops without it, whoever owns the
repository.

Keep the profile on disk and exclude it on the machine instead of in the project, by adding one line
to `.git/info/exclude`:

```
.atk/
```

That file is part of the local clone and is never committed or pushed, so the exclusion binds one
machine and adds nothing to the repository. A line in `.gitignore` would be the tracked change the
repository refused in the first place, and it would impose the choice on everyone else working in
the repository, including the people who own it.

The profile says how it is stored in the persistence line of its header, and
`skills/init/references/profile-template.md` carries a form for each of the four ways that can go.
That line is what `--audit` re-checks against the repository, so a profile carrying the wrong form
is the drift that hides the rest.

This is for a repository the team does not own. A team that owns its repository and leaves `.atk/`
untracked anyway pays the same price, usually for a reason that will not last, such as still trying
the kit out. That is the team's call, and the profile records it as a choice, not as a refusal: who
made it, and what has to happen before `.atk/` is committed. A profile that says the repository
refuses the file when it does not states something false about the repository.

The price, worth naming before choosing it. Everyone who works on the project runs `/atk:init`
separately, and their answers drift apart with nothing to reconcile them. Anyone who has not run it
gets a hard stop from the Required group, and a hedged artifact from the Required-soft one. Overrides
drift the same way and more quietly, since a skill with no override file behaves exactly as shipped,
so two people review the same pull request under two different rules and neither has a way to see
why. Keep the answers somewhere the team does share, the team's own wiki or the ticket that set the
project up, so that the next person fills the profile from a record rather than from memory.

## How a skill cites it

Write the path as `.atk/profile.md`, resolved from the root of the target project, never relative to
the skill file. This is deliberately unlike the other kit-side shared files, which a skill cites as
`shared/<file>.md`: those ship with the kit, this one does not.

The root of the target project is the one Where the project root is defines above, and that section
holds both halves of finding it: the walk, and the check that the profile it lands on is this
project's. Find it by walking up from the working directory; do not take the top level of the current repository for it,
which is a different directory in two of the four shapes.

Read the profile once at the start of a run. Do not re-read it per step, and do not cache values
across runs.

## Sections

`.atk/profile.md` carries these seven sections and no more. A section with no skill consuming it is
a section to delete.

| Section | Holds | Read by |
|---------|-------|---------|
| Project | Name, repository, the shape from the four above, package manager, and, where the shape names them, the member repositories with their paths, remotes, owning teams, and how each is linked | all |
| Layers | Per layer: directory, standards document, reference module | plan, implement, fix, verify, run-cases |
| Commands | Per app: test, build, lint, and any extra command a change requires, and the `Setup` line, the command that installs dependencies | plan, implement, fix, verify; orchestrate, for `Setup` and for the commands its jobs take turns on |
| Docs | Docs root, a docs root of its own for any member that keeps one, the language that root is authored in and the mirrors beside it, each recorded on its own line, where conventions live and which of those documents carries the review checklist, where designs live, whether the project writes its reference documents before the code or after it, the agent instruction file if any, and the reference-document kinds table from `shared/artifact-paths.md` when the project changes a row, adds one, or names a template of its own for a kind, with the front-matter map beside it | every skill that writes an artifact |
| Tracker | Tracker in use, repository owner, where the incoming specification lives | intake, catchup, review, release; fix, for the spec a bug was logged against; and every skill detecting a tracker, per `shared/ticket-adapters.md` |
| Team | Role mapped to a real name and to the identifier its code host knows them by, who approves what, the language the team writes artifacts in, and, optionally, `Reading agent model` and `Review agent model`, the model of the agents a skill spawns to read wide and to review | all |
| Verify | How to start each app, how to know it is ready, where logs go, how to confirm a side effect, how to bring the data store to the branch's state, which stores other sessions also read, how to clean up, how to be sure the target is local, and, optionally, an `App` line per mobile platform: the app's directory, the command that builds it for the local stack and installs it on a named device, its identifier, and the commands that clear its data on an emulator and print its version, each command that acts on a device taking the confirmed device's serial; and, optionally, `Start needs`, the paths of the files git ignores that the start command reads, never their content, and `Evidence log`, the environment settings that make the log complete and machine-readable for evidence | verify; run-cases, for the `App` line alone |

The authored language in Docs is not the working language in Team, and a profile that fills one
from the other will put a document in the wrong place. Team says which language a skill writes
prose in. Docs says which branch of a language-partitioned tree is the source the mirrors copy
from, which is a fact about the directory layout and stays true when a Vietnamese team writes an
English document. A tree that is not partitioned records that and nothing else;
A root partitioned by language in `shared/artifact-paths-details.md` owns what each skill
then does with it.

Three entries in Docs change what a skill does rather than where it writes. Beside the kinds table,
the front-matter map changes what one field is called, and answer lines record what a file already
in a spec directory is and how a version moves where a kind's shape came from no template.

- `Contract: first` or `Contract: code`: whether a reference document of any kind but `screen` may
  exist before the code it describes. `shared/spec-docs.md` owns what each value means, and why a
  missing line reads as `code`.
- The `Template` column of the kinds table: the project's own template for a kind, a path from the
  project root, written only for the kinds the project has one for. `atk:spec` takes a document's
  shape from it when the directory holds no document yet, per The project's own shape wins in
  `shared/spec-docs.md`. Before a template is read, it must exist as a Markdown or other text file,
  its real path, symbolic links resolved, must sit inside the project root, and it must be none of
  the files rule 9 of `shared/team-roles.md` keeps unread, the rows of Paths that are a finding on
  their own in `shared/secret-scan.md` among them. Otherwise it is refused in one line, naming what
  failed and not the file's content, and the run falls back to the next source of the shape.
- The front-matter map, optional, beside the kinds table: one line per kit field the project
  carries under a name of its own, `owner: updated_by`. A line is refused in one line, and the run
  writes the kit's own field instead, when it is not one to one, when its kit field is one Front
  matter under a project shape in `shared/spec-docs.md` keeps by name, or when its project field
  records approval or finality, which that section leaves to the approver. `atk:init` never
  guesses a map line, writes one only when a person gives it, and `--audit` reports a line that
  would be refused.
- Also beside the kinds table, the Tech Lead's answers about a file in a spec directory or about
  how a kind's documents are versioned, and a kind's approver's answer about which shape its
  documents follow, one line each: about a `conventions.md` or an `index.md` the kit did not write,
  `API conventions document: <path> is | is not, <name>, <date>` and
  `Schema index: <path> is | is not, <name>, <date>`, and about a file named like a template,
  `Not a template: <path>, <name>, <date>`, and, for a kind whose documents carry a version and
  take their shape from no template, how that version moves, `Version rule: <kind>: <rule>, <name>,
  <date>`, per Change history and version under a project shape in `shared/spec-docs.md`, and, for
  a kind whose documents split into shapes git cannot choose between, `Shape: <kind>: follows
  <path of a document in that shape>, <name>, <date>`, per The project's own shape wins there. A
  run reads them before asking, so each question is asked once.
- Those answer lines are the profile's one entry a skill other than `atk:init` writes. `atk:spec`
  adds a line when the answer comes, even to a profile at `APPROVED`: the line records a decision
  the Tech Lead, or for a `Shape` line the kind's approver, has just made, so the write moves
  `updated`, leaves `status` as it is, changes no
  other line, and is named in the run summary. With no profile there is nowhere to write it: the
  summary names the line for whoever writes the profile, and the next run asks again.
- `Run trace: off`: no skill leaves a run trace in this project. A missing line, and a missing
  profile, mean on. `shared/run-trace.md` owns what a trace holds, and rule 10 of
  `shared/team-roles.md` is the obligation the line switches off.

Two optional lines in Team change what a skill does too: the model it asks for when it spawns a
read-only agent. They are the team's cost decision, approved with the rest of the profile; the kit
ships no model name as a default and never chooses one.

- `Reading agent model`: for the agents that read wide, and `Review agent model`: for the agents a
  review or a challenge spawns, each kind as the reviewer bullet of `shared/host-capabilities.md`
  defines it, the band 1 reviewer taking neither.
- The value is `inherit`, or `<harness> <model>` pairs separated by `;`, the harness one of
  `claude-code`, `cursor` and `codex`. An example of the form, not a default:
  `- Reading agent model: claude-code sonnet; codex <a model ID Codex accepts>`.
- The run names its own harness from its own context, reading `codex-cli` as `codex`, and never from
  the run trace header, so the lines hold under `Run trace: off`. A run that cannot tell which of
  the three it is on passes no model and says so, never guessing.
- The model is copied as written, an alias or a full ID, and passed as it is. The kit keeps no table
  of models and checks no name; the harness judges it.
- A missing line, `inherit`, or a line with no pair for the run's harness passes no model, which is
  the harness's own choice and every project's behaviour before these lines.
- A harness named twice: the first pair wins, and the run says the second was ignored.
- A malformed value, a pair with no harness name or no model, or a harness name outside the three,
  is read as no line, and the run says the line could not be read.

`shared/host-capabilities.md` owns what a skill does with the model: passing it, saying so where the
run already states what it spawns, and degrading where the harness cannot take it.

Every entry is a pointer or a command, never prose copied from elsewhere. A section that runs long
because it has started explaining instead of linking is duplicating a document; a section that runs
long because it is a list of short labelled fields, as Verify is, is fine.

An answer nobody has yet is recorded as `TBD` plus the name of the person who owes it. Never blank,
and never guessed. The exceptions are `Run trace`, `Reading agent model`, `Review agent model`,
`App`, `Start needs` and `Evidence log`, lines whose absence already has a meaning: with no answer each is left out rather than
written `TBD`, since a missing `Run trace` is read as on, a missing model line as the harness's own
choice, a missing `App` line as a project with no app on a device, a web project among them, and a
missing `Start needs` or `Evidence log` as one more question `atk:verify --baseline` asks at its
start, and a `TBD` there would read the same while looking like a question somebody still owes. For the same
reason a re-run of `atk:init` never asks for `Run trace` again, its first run never asks for either
model line, and `--audit` never reports any of the first three as missing or drifted, nor a
missing `Start needs` or `Evidence log` as missing: its absence is an answer.

## The precondition rule

Skills fall into three groups. The group decides what a skill does when `.atk/profile.md` is absent
or incomplete.

| Group | Skills | Behavior when the profile is missing |
|-------|--------|--------------------------------------|
| Required | implement, fix, verify (but `verify --env`) | Stop. Say what is missing and that `/atk:init` creates it. Change nothing. |
| Required-soft | orchestrate, plan, review, qa, run-cases, security, release, convention, spec | Continue, and state in the artifact that no profile was found, so every command and path in it is a guess. |
| Not needed | tailor, intake, catchup, estimate, design-doc, breakdown, incident, retro, onboard, handover | Never mention the profile. |

`atk:init` is in no group. It is the skill that writes the profile, so a missing one is its input
rather than its problem. `atk:help` is in no group either, for a neighbouring reason: a missing
profile is one of the states it reports, and it names `atk:init` when the skill it recommends would
stop without one.

The column describes the missing case only. A `Not needed` skill may still read a section that helps
it when the profile happens to be there: `atk:catchup` reading Tracker to find the incoming specification
is the usual example. What the group forbids is the other three behaviours. It never requires the
profile, it never stops or degrades its output because the profile is absent, and it never mentions
the profile to the user in either state. A reader who has not run `/atk:init` must not be able to
tell from the artifact that the file exists as a concept, which is why `atk:intake` reads the same
Tracker row and says nothing.

The practical test: delete the profile, run the skill again, and compare. A `Not needed` skill
produces the same artifact with the same confidence, only having worked a little harder to find what
the profile would have told it.

Two things are read by every `Not needed` skill whenever the profile is there: `Run trace` in Docs,
which decides whether the run leaves a trace, and the Name and Host identifier columns of the Team
section, which write the names on a trace's `gate` lines, both per `shared/run-trace.md` and Names on
gate lines in `shared/run-trace-details.md`. A third is
read by such a skill that spawns a read-only agent, `atk:catchup` and `atk:onboard` reading wide and
`atk:design-doc --challenge` with its lenses: the model line for that kind of agent in Team. Reading
it changes nothing the user sees, with three exceptions to the test above. `atk:design-doc --answer`
writes the names in its `Answered by` and `Relayed by` cells by the same rule, so a person reads as
one name in the design and in the trace, and without the profile by the fallback of that rule. And a
name that only partly matches a row is confirmed with the person, a question no run without the
profile asks. And where a model line applies, the run says which model it asked for, and what kept
it from being passed, in words about the agent and the model and never about the file or the line,
the forms of The model of a read-only agent in `shared/host-capabilities.md`. Without the profile
there is no line, so none of these appears. The skill still never mentions the
profile, and a trace it does not write is never explained by naming the file.

`atk:spec` is Required-soft rather than Required because it has two other ways to find its
footing: the documents already in the directory, whose shape it copies, and the four default kinds.
What it loses without a profile is the project's own directory layout, so it says so and carries on.

Three groups rather than two, because the middle case is real: `atk:review` can still read a diff
against a requirement without knowing how the project builds. What it cannot do is run the
compile check. Saying so in the review is honest; skipping it silently is not.

A skill in the Required group checks for the section it actually uses, not merely for the file.
`atk:verify` without the Verify section is as blocked as `atk:verify` with no profile at all.

`atk:verify --env` is Required-soft. On a deployed environment it starts nothing, so the Verify
section's `Start`, `Ready when`, `Logs`, `Prepare`, `Shared stores`, `Cleanup` and `Local only`
lines have nothing to do; it reads the Team section and, on a device client, the `App` line, and
without a profile it continues and says so in its report.

### The sentence to use

A Required-group skill that stops because there is no profile at all says, in the artifact and in the
session:

> No `.atk/profile.md` found in this project. This skill needs the `<section>` section to know how
> to `<what it would do>`. Run `/atk:init` to create it.

A Required-group skill that stops because the profile exists but the section it needs is absent, or
still `TBD`, says this instead:

> `.atk/profile.md` has no usable `<section>` section. This skill needs it to know how to `<what it
> would do>`. Run `/atk:init --audit` to fill it in.

Two sentences rather than one, because the difference matters to the person reading it. "Not found"
sends someone to create a file that is already there and already committed, and the minute they spend
establishing that is a minute the sentence cost them.

A Required-soft skill that continues opens its artifact with:

> No `.atk/profile.md` found. Commands and paths below are inferred from the repository and have not
> been confirmed by the team.

## Why this rule lives in a skill and not in a hook

All three harnesses can ship a hook inside a plugin, so the gate could technically live there. It
does not, for two reasons.

The three hook dialects differ in event names and output contracts: Claude Code and Codex fire
`SessionStart`, Cursor fires `workspaceOpen`. Putting the rule in a hook means maintaining three
implementations of one rule, and three implementations of one rule drift apart. That breaks the
property the whole kit is built on: write `SKILL.md` once, all three manifests pick it up.

The rule is also not uniform. Ten skills need no profile at all, and a hook that blocks everything
would stop `atk:intake` from turning a chat message into requirements, which needs nothing from the
repository.

A hook is still useful as a reminder at session start. It answers one question, "does this project
have a profile yet", and it never blocks. The policy above stays here.
