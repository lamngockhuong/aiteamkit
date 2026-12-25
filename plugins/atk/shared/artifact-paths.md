# Artifact paths

Shared output convention for every `atk` skill. Referenced from `skills/<name>/SKILL.md` as
`shared/artifact-paths.md`, which is `../../shared/artifact-paths.md` relative to a skill file.

Every skill that writes a file writes Markdown into the **target project**, never into the atk kit
itself; `atk:help` writes none, its run trace aside, which is not an artifact. Four exceptions write
a file that is not Markdown: `atk:convention`, which may also write the project's own collaboration
files, one of which is not Markdown, as the paragraph after the table says; `atk:qa`, whose cases
may be exported as CSV; `atk:estimate`, whose comparables snapshot is tab-separated; and
`atk:security`, whose `--delivery` detail file is tab-separated.

## Root

The docs root is `docs/` unless the project says otherwise. Before writing, check in this order and
use the first that exists: the project `CLAUDE.md` or `AGENTS.md`, an existing docs folder with the
same shape, then `docs/`. Never create a second parallel tree beside one that already exists.

The root that path hangs off is the project root, defined per Where the project root is in
`shared/project-profile.md`. In a project of one repository the project root and the repository root
are the same directory, and the next subsection changes nothing.

### A project that spans several repositories

Where the shape in `.atk/profile.md` names member repositories, the docs root hangs off the project
root, and that is where an artifact about the project goes: the requirements, the design and its ADR,
the breakdown, the estimate, the retro, the release record, the security record and the threat
model, the incident record, the runbook, the onboarding documents, the conventions, the master test
plan, the reference document of any contract two members share, the run trace of every skill, and
the comparables snapshot of `estimate`, whose `git` checks run
in the repository that holds that root, `git -C <its directory>`, never in the member the session
started in.
One tree, read by every team.

Under `parent + members` that tree is in the parent repository, which is what the parent repository
is for, and it is committed like any other document. Under `workspace` the project root belongs to no
repository, so the tree there is tracked by nothing: the same price the profile pays under that
shape, per Projects that span several repositories in `shared/project-profile.md`. Name it before
writing rather than after, and say the same thing the profile's own paragraph says, that a workspace
root made into a repository ends it for good. Do not quietly promote one member's docs tree into the
project's: a document about the whole project sitting in one team's repository is a document the
other teams will not think to look in.

An artifact that is the evidence for one change is the exception, because it travels in the pull
request carrying that change and a pull request cannot reach outside its own repository. The
implementation record, the fix report, the verification record, the review report and the shipping
record are written into the docs root of the repository the change is in, resolved there by the same
order as above.

A member with a docs root of its own, recorded in the `Docs` section of the profile, uses it. A
member with none falls back to the project docs root rather than creating a tree the team never asked
for, which replaces the last step of the order above for that member. Say what the fallback costs
before writing rather than after: the artifact lands in a second repository, so it cannot be in the
pull request the reviewer is reading, and only a link joins them. `shared/finalize-steps.md` owns
that link.

`atk:plan` writes under `plans/` at the project root and not at the member's, because one plan may
cover several members. Each step names the repository it touches, which is the same information a
per-member directory would carry and in the place the step is read.

### A root partitioned by language

Some projects split the docs root by language: `docs/` beside `docs/ja/` and `docs/vi/`, holding
the same documents in the same subdirectories. Recognise it by both halves of that, a directory
whose name is a language code, and at least one `.md` filename it shares with the branch beside it.
A directory named after a subject is not this, which is why `docs/api/` never qualifies.

Overlap rather than equality, because the two sides are never equal. The authored branch also holds
the language directories themselves, and it holds whatever the mirrors leave out, which for this
kit is `docs/derived/` and `docs/records/`. A translation that has covered four documents out of
thirty is the ordinary state of a bilingual tree, not a tree that has stopped being one.

Which language the tree is authored in has three sources. Check in this order and use the first
that answers, the same order the docs root itself resolves in: the project `CLAUDE.md` or
`AGENTS.md`, then the `Authored language` line in the `Docs` section of `.atk/profile.md`, then the
tree, where the authored branch is the one the mirrors copy from, which is the root itself.

Where every branch carries a language code and the root holds no documents of its own, which is
what Docusaurus and Astro Starlight lay out by default, there is no unmarked branch to read the
answer off. Ask which language the tree is authored in. Guessing there writes a third sibling
outside every branch, which is the shape this rule exists to prevent.

That question is about the directory layout, not about the profile, and it is asked whenever no
source above answers it. A skill in the `Not needed` group of `shared/project-profile.md` may
therefore ask it without leaving its group: the group forbids requiring the profile, degrading
without it, or mentioning it, and asking where a document goes does none of the three. Ask about
the tree, never about the file.

In a partitioned tree the language a run writes in chooses the branch, rather than changing the language
of the file at one fixed path. A run writing Vietnamese puts it at `docs/vi/onboarding.md`; it does
not write Vietnamese to `docs/onboarding.md`, which is the path that tree reserves for the authored
language. Doing the latter leaves one document that matches no other document in the tree, and the
next person to run the skill cannot tell whether that was a decision or an accident.

The language of a run is not always a flag, and this is where the rule is easiest to lose. `--lang`
sets it when it is passed. When it is not, rule 6 of `shared/team-roles.md` sets it: artifacts
follow the team's working language, which defaults to the language the user writes in. A team
working in Vietnamese therefore reaches `docs/vi/` on a bare invocation, with no flag anywhere to
point at afterwards. Read the language off the run, not off the argument list.

The authored-language file is the one the tree expects to exist. A mirror written without it is
half a pair, and the run still writes the mirror: it then names the authored-language path that is
now missing and lets the team decide whether to write it. Do not write a language nobody asked for
in order to fill the gap.

An explicit `--lang` overrides the working language for this run and does not have to agree with
it. What neither of them may do is move a language onto another language's path.

A Reference artifact updated in place leaves its mirrors behind unless the run carries them. Where
the same filename exists in another branch, the run that changes what one copy says brings every
existing copy level in the same run, or, before it ends, names each copy it left behind and asks
whether to update it. A mirror that already exists is not a language nobody asked for: somebody
asked for it when it was written, and a copy that now says something else is the stale line this
group exists to prevent.

A project that wrote its artifact before any of this already has a file at the unpartitioned path,
and the run that now lands in a branch leaves it behind. Say so rather than walking past it: name
the older file, say that the tree expects the document at the branch path from now on, and let the
team move it or mark it `SUPERSEDED`. Silence there leaves two documents that both read as current,
and the stale one sits at the path people still look in.

Only Reference-group artifacts that sit under the docs root are mirrored this way. `.atk/profile.md`
and `.atk/overrides/<skill>.md` are Reference and live outside it, so the language of the run
decides what they are written in and never moves them. A record and a derived artifact describe a
moment, in the language of the run that produced it, and translating one would be translating
history; they are never mirrored.

Not mirrored is not the same as having no branch. `docs/records/` and `docs/derived/` sit in the
authored branch, once, whatever language each file inside them happens to be in, and where every
branch carries a language code they sit in the branch the answer above named. Leaving them at the
bare root there would create the third sibling this section exists to prevent, and it would do it
to `docs/adr/` as well.

`--out` still wins over all of this.

## Default paths

| Skill | Default output |
|-------|----------------|
| `help` | No file but the run trace: the answer is given in the session, because everyone it is for is present |
| `orchestrate` | A proposal record at `docs/records/orchestration/<date>-<ticket>-<slug>.md`, one per approval, never edited once committed: a later approval is a new record linking the one before; while it runs, a run state at `docs/derived/orchestrate/<run-id>/`, holding its progress log in the coordinator's tree and one result file per job in that job's worktree, held out of git by an ignore file in `docs/derived/orchestrate/` (see Progress log, below) |
| `init` | `.atk/profile.md` (see the exception below) |
| `tailor` | `.atk/overrides/<skill>.md` (see the exception below); a `--feedback` record at `docs/derived/feedback/<skill>-<date>.md`, with everything in the skill name that is not a letter, a digit, or a hyphen flattened to a hyphen, so a namespace becomes `<namespace>-<skill>` and no name a person typed can write outside the directory |
| `intake` | `docs/records/requirements/<date>-<ticket>-<slug>.md` |
| `catchup` | `docs/derived/catchup/<date>-<ticket>-<slug>.md`; in document mode, a temporary page at `docs/derived/catchup/documents/<date>-<slug>.md`, held out of git by an ignore file holding `*` in that directory and never offered to be committed, per `skills/catchup/references/document-explainer.md` |
| `estimate` | `docs/records/planning/estimate-<date>-<ticket>.md`, where `-<ticket>` is the epic when the run was given one, the ticket when it was given exactly one, and left out otherwise: several tickets, a backlog document, or none. Two epics estimated in one minute get two names; two runs that still collide take the next free suffix. Beside it, the comparables snapshot, derived and never staged, at `docs/derived/estimate/comparables-<tracker>-<project>.tsv`, per `skills/estimate/references/comparables-pool.md`. `--out` moves the sheet alone: the snapshot stays under the docs root, where the next run finds it |
| `design-doc` | `docs/records/design/<date>-<ticket>-<slug>.md`, ADR at `docs/adr/NNNN-<slug>.md`; under `--spike`, `docs/records/design/<date>-<ticket>-spike-<slug>.md` and no ADR |
| `spec` | `docs/api/<resource>.md`, `docs/database/<table>.md`, `docs/features/<slug>.md`, `docs/screens/<screen>.md` (see below); `docs/api/conventions.md` and `docs/database/index.md`, the API conventions document and the schema index, where the kit's template is the shape or the project already keeps one |
| `breakdown` | `docs/records/planning/breakdown-<epic>.md` |
| `convention` | `docs/standards/`, an `index.md` plus one `<tech>.md` per technology and a `<layer>/<tech>.md` where its rules differ by layer, for a project with nothing written; `docs/conventions.md` where the kit wrote one before; on request, the collaboration files the project lacks (see below) |
| `plan` | `plans/<YYMMDD-HHMM>-<slug>/` holding `plan.md` and one file per phase (see below); under `--review` no plan file at all, and a report at `docs/derived/reviews/plan-<slug>-<date>.md` |
| `implement` | The code; the implementation record becomes the pull request body, and an optional copy goes to `docs/derived/implementation/<date>-<ticket>-<slug>.md`; while it runs, a progress log at `docs/derived/implement/<run-id>/progress.md` (see Progress log, below) |
| `fix` | `docs/records/fixes/<date>-<ticket>-<slug>.md`; while it runs, a progress log at `docs/derived/fix/<run-id>/progress.md` (see Progress log, below); a runtime sample's raw output and scripts at `docs/derived/fix/<run-id>/media/`, per `shared/before-after-evidence.md` |
| `verify` | `docs/records/verification/<date>-<ticket>-<slug>.md`, with any screenshots in `docs/records/verification/<date>-<ticket>-<slug>/` beside it; while it runs, a progress log at `docs/derived/verify/<run-id>/progress.md` (see Progress log, below); media, raw output and case scripts at `docs/derived/verify/<run-id>/media/`, per `shared/before-after-evidence.md` |
| `review` | `docs/derived/reviews/<pr>-<date>.md`, written on every run, `<pr>` replaced as `## Output` of `atk:review` says where the target is not a pull request; under `--comment` the findings also go to the pull request |
| `qa` | `docs/qa/master-test-plan.md`, one per project, under `--master`; `docs/qa/test-plan-<slug>.md`, `docs/qa/test-cases-<slug>.md`, and `docs/qa/test-cases-<slug>.csv` beside it when a CSV is exported; the CSV is committed with its source and regenerated with it, never edited; under `--record` and `--retest`, a run record at `docs/records/test-runs/<YYMMDD-HHMM>-<ticket-or-slug>-<scope>.md`, never written over, whose content changes once committed only in its `status`, the `Ticket` cells `--bug` sets, and a recorded redaction; under `--review`, no cases file is written at all, and a report at `docs/derived/reviews/qa-cases-<slug>-<date>.md` |
| `run-cases` | A run record at the path `qa` uses for one, `docs/records/test-runs/<YYMMDD-HHMM>-<ticket-or-slug>-ids.md`, under the same rules, with its evidence in `docs/records/test-runs/<YYMMDD-HHMM>-<ticket-or-slug>-ids/` beside it; the triage report and the run log at `docs/derived/run-cases/<run-id>/`; recordings of a failing case at `docs/derived/run-cases/<run-id>/media/`, per `shared/before-after-evidence.md`, never moved beside the record |
| `security` | `docs/records/security/<date>-<ticket>-<slug>.md`, or `docs/records/security/<version>.md` for a release scope; under `--threat-model`, `docs/security/threat-model-<slug>.md`; under `--delivery`, a report at `docs/derived/security/delivery/<run-id>-report.md` and the history scan's detail file beside it at `<run-id>-detail.tsv`, held out of git by an ignore file holding `*` in that directory, confirmed with `git check-ignore -q` before either is written and never offered to be committed, with no record unless the person asks for one, per `skills/security/references/delivery-readiness.md` |
| `git` | No document of its own: the commits and the pull request. An optional shipping record goes to `docs/derived/shipping/<date>-<slug>.md` |
| `release` | `docs/records/releases/<version>.md` |
| `incident` | `docs/records/incidents/<date>-<slug>.md`, runbook at `docs/runbooks/<slug>.md` |
| `retro` | `docs/records/retros/<sprint-or-date>.md` |
| `onboard` | `docs/onboarding-<role>.md` under `--role`, `docs/onboarding.md` without it; a defect found while verifying a setup step at `docs/derived/onboarding/setup-defects.md` |
| `handover` | `docs/records/handover/<date>-<from>-to-<to>.md` |

`--out <path>` overrides the default on every skill that writes a file, which is every skill but
`help`.

`atk:convention` may also write `CONTRIBUTING.md`, the pull request template, and `CODEOWNERS`, each
at the location its host reads, per `shared/host-file-locations.md`, and never into the docs tree
this file governs. They are the project's own collaboration files rather than artifacts of this kit:
none carries the front matter block, `CODEOWNERS` is not Markdown at all, and the persistence groups
below do not classify them. What they do share with every group is that they are **committed**: the
team owns them afterwards the way it owns its linter config, and updates them the way it updates
one. `--out` does not move them, because a host reads them where it reads them and nowhere else.
`skills/convention/references/collaboration-files.md` holds the rest, including that they are
offered and picked rather than created.

### The exceptions: `init`, `tailor`, and `plan`

Three skills write **artifacts** outside the docs root, for two different reasons. The collaboration
files above are a separate case and not counted here: they are the project's files rather than this
kit's, and where they go is the host's decision rather than ours.

`atk:init` writes to `.atk/profile.md`, apart from the answer lines `atk:spec` adds beside its kinds
table, per `shared/project-profile.md`, and `atk:tailor` writes to `.atk/overrides/<skill>.md`. Every
other artifact here is prose a person reads and reviews; these two are read by a skill, and mixing
the two kinds makes the docs tree noisy. Both are committed, except under the `workspace` shape, where the project root belongs to no
repository and nothing tracks either of them, and except where the repository refuses the file.
`shared/project-profile.md` and `shared/project-overrides.md` explain the rest, including what
separates the two files and, under "When the repository will not take the file", what a refusal
costs.

The override file is named after the skill it belongs to, with no date and no ticket, for the reason
the next section gives: the next person looks for the skill, not for the sprint in which somebody
decided to change it.

`atk:plan` writes a directory under `plans/` at the project root, not under the docs root, and
names it `<YYMMDD-HHMM>-<slug>` rather than by ticket. Both choices exist so the output sits where
other planning tools in the ecosystem already look, and so a project that has a `plans/` tree does
not end up with two of them. The ticket is not lost: it stays in the `ticket:` field of the index
front matter, which is where every other artifact carries it anyway.

A project whose `.gitignore` already covers that directory is saying it does not keep plans. That is
the general case under Persistence below, and a plan is the sharpest instance of it, because a plan
the rest of the kit believes exists is one every later skill reads from and nobody will ever find.

A project that keeps its plans somewhere else says so in its `CLAUDE.md` or `AGENTS.md`, and that
wins, exactly as the docs root rule works above.

### Named after the subject: `plan` is dated, `spec` is not

`atk:spec`, `atk:tailor` and `atk:onboard` are the skills whose file names carry neither a ticket nor
a date, and so are the test plans and the cases file of `atk:qa`, the master test plan named after the
project and the others after their feature, whose run records and review reports
are dated like any record or report, and so is the threat model `atk:security` writes. A reference document is named after the thing it describes, one file per resource, per
table, per feature, per screen, or per skill, because the next person looks for the subject rather than for the
sprint it was built in. The `spec` kinds:

| Kind | Directory | One file per | Template |
|------|-----------|--------------|----------|
| `api` | `docs/api/` | resource | |
| `db` | `docs/database/` | table | |
| `feature` | `docs/features/` | feature | |
| `screen` | `docs/screens/` | screen | |

A project overrides a row, or adds a row of its own, in the `Docs` section of `.atk/profile.md`. The
`Template` column is empty in the kit and is filled only there, for a kind the project keeps a
template of its own for: a path from the project root, which `atk:spec` takes the shape from when the
directory holds no document yet, per The project's own shape wins in `shared/spec-docs.md`. The
kind name is also the value of `--kind`, so a kind the project declared is invocable without touching
the kit.

Two names in those directories are not a subject: `conventions.md` in the `api` directory is the API
conventions document, and `index.md` in the `db` directory is the schema index. Neither is a resource
or a table named after the file, neither is copied as the shape of a resource or a table, and a skill
that lists the documents of the kind reads each as what it is, and reads `conventions.md` beside an
`api` document, since the error body and the meaning of each code live there. When each is written,
and what happens to a file already at either path, is in `skills/spec/references/api-spec-template.md`
and `skills/spec/references/db-spec-template.md`.

A template is not a document of its kind either, and only a file at a path the `Template` column
names is one. No write copies it as a neighbour, `--check` does not list it, and no skill that reads
the directory reads it as a contract, since its endpoints and columns are placeholders. A file in a
kind directory whose name holds `template` and that no profile names is still a document, since a
subject can carry the word, a `notification_templates` table among them: a write does not copy its
shape until the Tech Lead has said it is not a template, taking the shape from the next source
meanwhile, and `--check` and every skill that reads the directory list it as possibly a template,
naming the Tech Lead to confirm, rather than drop it or read it without saying so. Once the Tech
Lead says it is not one, the `Not a template` line in the profile, per `shared/project-profile.md`,
records it, and it is read as any other document from then on.

A `Docs` row names where a kind of document lives, and that is all it does. It cannot move an
artifact out of the persistence group Persistence below puts it in, and it cannot send one into a
directory the project ignores, whatever the row says. A row that reads like a home for reports,
`plans/reports/` being the usual one, is usually the second of those: it is the project's own
working tree, ignored as often as not, and a Record-group artifact written there is a record the
rest of the kit believes exists and nobody can read.

## Persistence

Three groups, and the group decides both what happens to a file after the work that produced it is
merged and which directory it goes in.

| Group | Which | Directory | After the merge |
|-------|-------|-----------|-----------------|
| Reference | the `spec` kinds, `docs/qa/`, `docs/security/`, `docs/standards/` and `docs/conventions.md`, the onboarding documents, `docs/runbooks/<slug>.md`, `.atk/profile.md`, `.atk/overrides/<skill>.md` | the top level of the docs root, and `.atk/` for the profile and the overrides | Updated in place. It claims to describe what the project does today, or for a `spec` kind under `Contract: first` what it is agreed to do, so a stale line in it is wrong rather than old |
| Record | requirements, planning, design, orchestration proposals, fixes, verification, test runs, security reviews, releases, incidents, retros, handover, and the ADR | `docs/records/<kind>/`, the ADR excepted | Left alone. It describes a moment, and rewriting it destroys the only account of what was true then. A design and its ADR are edited in place until `APPROVED`, and an `APPROVED` plan while no phase has started, per Before writing |
| Derived | the implementation record, the review report, the catchup brief and its document-mode page, the skill feedback record, the shipping record, the onboarding setup-defect report, the `run-cases` triage report and run log, the progress log of `fix`, `verify`, `implement` and `orchestrate`, with the job result files beside the last, the run trace of every skill, the comparables snapshot of `estimate`, the delivery report of `security` and its detail file | `docs/derived/<kind>/` | Safe to delete. Everything here is either a copy of something else, rebuilt by running the skill again, the working state of a run in progress, which is never staged and whose deletion costs only the work it had ruled out, the trace of a finished run, never staged either, whose deletion costs only the evidence it held, or a snapshot of the tracker, never staged, whose deletion costs the next run one full read and, while the tracker is down, its fallback. The delivery report is rebuilt by running `atk:security --delivery` again, the owner's answers asked again with it, and is deleted before a handover by copy or archive, per its row above |

Three questions place a kind, in this order. Does something else already hold the original, or does
re-running the skill reproduce it? Then it is derived. Otherwise, does it describe a moment, which
its name says by carrying a ticket, a date, a sprint, or a version? Then it is a record. What is
left describes the system as it currently is, or as it is agreed to be, and that is reference.

The question about the name is the one that settles the cases people argue about. `docs/qa/` is
named after the feature, or the project for the master test plan, rather than the sprint, and a
regression suite is updated when the feature
changes rather than written again, so test cases are reference and sit at the top level.

One exception, and it is deliberate. ADRs stay at `docs/adr/` although they are records and are
never edited once approved, because people browse that directory the way they browse reference:
numbered, one line per decision, the short permanent form of a design document that has grown
long. Burying it one level down hides the thing most likely to be looked up.

A project that already keeps these kinds at the top level of its docs root keeps them there. The
grouping is the kit's default for an empty tree, not a move to perform on a project that has been
writing to `docs/design/` for a year, and splitting a directory in half is worse than either shape.

Every file in the first two groups is committed, the same as `.atk/profile.md` and under the same
two exceptions.

A project whose `.gitignore` covers the directory an artifact is bound for overrules that. The group
is this kit's default for where a file should end up; whether this repository keeps it is the
project's decision, and it wins here the same way it wins over the docs root above. What may not
happen is the team learning it afterwards. Name the directory before writing the file, say that the
artifact will not be staged and will not travel in the pull request, and let the team decide whether
to track it, to put it elsewhere, or to write it there anyway. The check is
`git check-ignore -q <file>` on the path of the file about to be written, run before it is written
and judged by its exit status: 0 means ignored, 1 means not ignored. It also sees
`.git/info/exclude` and the user's global excludes, which a reading of `.gitignore` misses. To name
the pattern and the file that ignore it, run `git check-ignore -v <file>` afterwards and read its
output, never its exit status: `-v` also exits 0 on a path a negated pattern re-includes, printing a
pattern that starts with `!`, and that path is not ignored. The file's path rather than its directory's, because a pattern ending in `/` matches only a
directory, and git cannot tell that a directory not created yet is one unless given a path inside it. A run that discovers it at the commit
has already made that choice on the team's behalf, and the artifact it wrote is a record the rest of
the kit believes exists and nobody will ever read.

Only the first two groups raise the question. A project that has ignored `docs/derived/` is doing
what the next paragraph already allows, so there is nothing to say and nothing to ask.

`docs/derived/` is the only part of the tree a project may leave untracked, and nothing in the
chain breaks if it does: the implementation record and the shipping record are copies of what lives
on the pull request, a catchup brief is rebuilt by running `atk:catchup` again, a review report by
running `atk:review` again, or `atk:plan --review` where what was reviewed was a plan, or
`atk:qa --review` where it was a cases file, a feedback
record is a copy of what was filed with whoever owns the skill it is about, and a setup-defect
report is rebuilt by running `atk:onboard` again against the repository as it stands then. The
triage report and the run log of `atk:run-cases` hold the detail behind a run record whose `In short`
already lists what they would be needed for, except where no record followed them: a dry run, a
harness with no automation for the run's client, a run where no case ran, or a run that stopped before it wrote
one. Then the triage report holds the only written copy of the agreed scope, and the run log the only
list of what the run may have created on the environment, and both are kept until a person has acted
on them. Screenshots under its `evidence/` directory are the only copy until the person who started
the run confirms them, and they are never committed while they wait.
A record nobody has filed yet is the only copy there is, and a review run without `--comment` posts
nothing, so its report is the only written copy until it is rebuilt; both are a reason to keep the
directory rather than a break in the chain. A run trace is read only to improve a skill, so losing
one costs that evidence and nothing downstream. The document-mode page of `atk:catchup` is an
explanation rebuilt by running the skill again, and no later run reads it: `atk:fix --findings`
walks only the page its own `atk:catchup` call returns in the same session. Eleven skills read one of the other
kinds: the progress log, the run log of `atk:run-cases`, the review report, the run trace, and the
comparables snapshot. `atk:fix`, `atk:verify`,
`atk:implement` and `atk:orchestrate` each read their own unfinished progress log, per Progress log, below,
and `atk:orchestrate` its job result files with it.
`atk:run-cases` reads
the run log of an earlier run of the same cases file, to offer the cases it deferred and to name data
created with no record after it; where that run wrote a record, the record lists the same. Four more read the review report: a second `atk:review` over the same target reads the newest one for that target, and on a pull
request the newest `atk:review` summary posted there beside it, to carry its finding identifiers
forward, and starts numbering at 1 and says so only when there is neither;
`atk:plan --review` and `atk:qa --review` each read the newest report for the same plan or the same
cases file, whatever its date, for the same reason; and `atk:convention` reads the `Convention gaps` section of the reports written for the project, per
Keeping them in step in `shared/review-checklist.md`. `atk:fix`, already counted, also reads a
review report it is given under `--findings`, to walk its findings with their author. And
`atk:tailor --feedback --runs` reads the
run traces of one skill, to count what repeats across its runs, and removes old ones only as
Retention in `shared/run-trace-details.md` says. `atk:estimate` reads the comparables snapshot its earlier runs
left for the same tracker and project, to refresh it from what changed and to fall back to it when
the tracker is down, per `skills/estimate/references/comparables-pool.md`. Nothing
else reads any of them. Losing a
progress log costs the ruled-out work, done again, and losing a
report costs a set of identifiers, unless a `--comment` run posted them, a list of gaps the next
review raises again, and the walk of `atk:fix --findings` on a review never posted, rather than a
step in the chain. A team that
wants a smaller repository adds one line to `.gitignore`; a team that
wants the copies keeps them. The kit writes no other artifact meant to stay untracked. Six derived
kinds are never staged whatever the project does with the directory: the progress log, held out by
a line in the local exclude file, the rest of its run directory by the staging rule of
`shared/finalize-steps.md`, or for `atk:orchestrate`'s whole run directory by its own ignore file;
the run trace, held out by an ignore file in its own directory, per the two subsections below; the
document-mode page of `atk:catchup`, held out as its row above says; the comparables snapshot of `atk:estimate`, held out by an ignore file in its own
directory, per `skills/estimate/references/comparables-pool.md`; the delivery report of
`atk:security` with its detail file, held out by an ignore file in their own directory, per
`skills/security/references/delivery-readiness.md`, since a list of what leaks must not be delivered
with the leak; and the media directory of a run, held out by an ignore file in its own directory,
per Where media goes in `shared/before-after-evidence.md`, since a recording or a raw log can catch
what the mask did not.

The split is why `docs/records/design/<date>-<ticket>-<slug>.md` and `docs/api/<resource>.md` are two
documents rather than one. A design argues for a change and cites the code as it stood before it;
the day the change merges, that citation stops being true and the document becomes an account of a
decision. The reference document begins where the design ends, and from then on it is the code that
has to keep up with it, or it with the code.

### Progress log

`atk:fix`, `atk:verify`, `atk:implement` and `atk:orchestrate` write a progress log as the run goes,
so a session that is compacted or ends resumes from disk instead of repeating what it had already
ruled out. `atk:orchestrate` keeps the job result files of its run in a directory of the same path
inside each job's worktree, copied into its own before a worktree is removed, and holds that
directory out of git with an ignore file holding `*` in `docs/derived/orchestrate/`,
checked with `git check-ignore -q` as `shared/run-trace.md` does for traces, in its own tree and in
every worktree a job writes in, rather than with the exclude line below, which names
`progress.md` alone. The run
log of `atk:run-cases`, in `skills/run-cases/references/execution.md`, is the instance this
generalises, and it keeps its own shape. Where another file says a skill that Progress log names, it
means those four, whose logs sit at `docs/derived/<skill>/<run-id>/progress.md`, and never
`atk:run-cases`, whose run log keeps its own rules.

- **Path.** `docs/derived/<skill>/<run-id>/progress.md`, where `<run-id>` is `<YYMMDD-HHMM>-<slug>`,
  the time the run started and the slug of its subject, with the next free suffix when that
  directory already exists, so two runs never share one. Creating it, the run adds
  `/<docs root>/derived/<skill>/*/progress.md` to the local exclude file of the repository that
  holds the docs root, `git rev-parse --git-path info/exclude` run there, creating its `info/`
  directory where the clone has none, once, unless the line is already there, so a `git add .` in a
  project that commits `docs/derived/` cannot stage a log, and a finished one is not counted as
  untracked work by `atk:git`. Then `git check-ignore -q <log path>` confirms it: a negation in the
  project's `.gitignore`, such as `!docs/derived/**`, takes precedence over the exclude file, and
  where the check fails the run says so before its first step. The run's closing message names the
  line it added, since it changed a file of the person's clone.
- **First line.** The subject, the branch, and the commit the run started from:
  `subject: <ticket key, pull request number, plan path, or the slug of a description> | branch: <name> | start: <short sha>`.
  A pull request number is written in its host's form, `#<n>` on GitHub and `!<n>` on GitLab, where
  merge requests are numbered apart from issues. A later run finds its log by that subject, written
  the same way. The branch is what `git symbolic-ref --short HEAD` prints, which is the branch's name
  even before its first commit; on a detached `HEAD`, where it prints nothing, the branch is
  `(detached)`. In a repository with no commit yet the start is `(none)`.
- **One entry per unit of work.** A hypothesis proved or ruled out, a round of fix and retry, a
  review round, the closing read after the last one, a step of work done without a plan, each with
  its time and its result in a line or two. A review round's entry also names its report's path and
  the files its fixes touched, which the next call has to name, per `shared/review-fix-loop.md`; the
  closing read's entry names its report's path. Written under rule 9 of `shared/team-roles.md`: a secret value is masked as in any artifact.
  A real person's data and an internal host are masked too, as `<redacted: kind>`, by the list in
  The data a record must not carry in `skills/qa/references/test-run.md`, since a log summarises a
  running system. A response body or a command's output is summarised by its status and the lines
  that matter, never pasted whole.
- **Last line.** The path of the artifact the run wrote, or `no artifact:` and why. Only the closing
  step writes a bare path. A path recorded before then, a draft report or a plan, is an entry with
  its label, `<time> draft report: <path>`, so a log that stops right after it still reads as
  unfinished.

A log whose last line is neither is a run that stopped before it finished, or one another session
is still writing. A later run of the same skill on the same subject reads the newest such log, by its
`<run-id>`, before its first step and offers it, naming the time of its last entry so the person can
tell a run that stopped from one still going. Every offer has the same three answers:

- **Resume** it, which carries its counts over.
- **Start fresh**: a new log counting from zero, and the old log's last line becomes
  `no artifact: superseded by <run-id>`, so it is not offered again.
- **Stop**, because the run is still going in another session. This run ends there and writes no
  log. A log on disk belongs to a session in this working tree, as the paragraph below says, and two
  live runs on one subject in one tree would edit the same files, and under `atk:verify` start the
  same processes on the same ports.

`atk:orchestrate` is the one exception to the same subject: a run of it carries several pieces, and
its log stays open while chains wait on people, or while an entry of its decision queue under
`--unattended` is unanswered. So it offers its unfinished logs whatever the inputs:
the newest alone, or where there are several, each with its pieces and the people its chains wait
on, for the person to pick one. A fourth answer, **Run separately**, leaves them as they are,
waiting chains included, and starts this run with a `<run-id>` of its own.

It never resumes without that answer. The counts that bound a run, hypotheses in `atk:fix`, rounds
in `atk:verify`, review rounds and the closing read in `atk:implement`, `atk:fix` and `atk:orchestrate`, carry over only on a resume, so a resumed run
cannot reset its own ceiling.

The offer also names the test that failed when the log looks stale: its branch is not the current
branch, or its start commit is no longer an ancestor of `HEAD`
(`git merge-base --is-ancestor <start> HEAD` fails). Only what both sides hold is compared: when either side is `(detached)`, the two are compared by start
commit alone, and when either start is `(none)`, or the repository still has no commit, by branch
alone.

The log lives in one working copy and is never staged, whatever the project does with
`docs/derived/`: it is one person's working state, not a record. The exclude line above, or the ignore file, holds that
for a teammate's `git add .` as well as for `atk:git`. A run in another worktree or clone
finds nothing and starts fresh, and the skill says that rather than promising more.

It is derived: deleting one costs the ruled-out work, which the next run does again from zero.

### Run trace

Every skill also leaves a run trace, `docs/derived/traces/<skill>/<run-id>.md`, by rule 10 of
`shared/team-roles.md`, unless the profile says `Run trace: off`. `shared/run-trace.md` holds its
path, its shape, and the ignore file and the check that must pass before it is written;
`shared/run-trace-details.md` holds its rare cases and the twenty kept per skill. Nothing of that is
restated here.

A trace is not a progress log, and a skill that writes a progress log writes a trace as well. The progress log
holds what a resume needs and is read by the next run of the same skill on the same subject; the
trace holds what an analysis needs and is read by `atk:tailor --feedback`. Neither is an artifact of
the run: a run that writes nothing still writes its trace.

## Naming

- A date in a file or directory name is `YYMMDD-HHMM`, taken from `date +%y%m%d-%H%M` on macOS and
  Linux or `Get-Date -UFormat "%y%m%d-%H%M"` on Windows PowerShell, in the local time of the machine
  running the skill. Do not guess the date or the time. Every `<date>` in the Default paths table and
  in every skill path that cites it means this, and so does the date half of `<sprint-or-date>`,
  where a sprint in its place carries no time. Two artifacts of one kind written on one day are
  common; two written in one minute are not.
- `<date>-<ticket>-<slug>` puts the ticket after the time, and leaves `<ticket>-` out where there is
  no ticket, so two runs over one ticket get two names. A ticket or an issue becomes its key, the
  letters, digits and hyphens of `PROJ-12` or the number of `#12`, `12`; a link becomes the key it
  points at; anything else is flattened to a hyphen. No `#` or `/` ever reaches a name.
- The name carries no time zone. A team spread across zones should know that two names written
  within the difference between its zones can sort out of order; nothing else depends on the zone.
- A path that already exists is not taken by a new artifact of a kind that is never written over:
  the next free suffix, `-2`, `-3`, goes before `.md` or at the end of a directory name. Names sort by
  the date and time, then by the suffix, the unsuffixed name first, whatever order a directory
  listing shows. A name written before the time was added sorts before every timed name of its day:
  the day is the `YYMMDD` it carries, or the `created` date in its front matter when it carries a
  ticket and no date at all. Two such names of one day sort by name.
- A lookup that matches a dated name by its shape accepts `YYMMDD` as well as `YYMMDD-HHMM`, so a
  report or record written before the time was added is still found.
- The time in a name is for ordering and uniqueness. A date inside a document, `created` and
  `updated` in the front matter or `agreed <date>` and `fetched <date>` in a rule's `source`, carries
  no time and is written `YYYY-MM-DD`. Where a document does state a time of day, in a timeline or a run
  record, it carries its offset, `10:51 +07:00`, so a reader in another zone reads it correctly.
- Slugs are lowercase kebab-case, derived from the title, at most six words.
- A reference document takes its name from its subject, not from a title: the resource, the table,
  or the feature. Lowercase kebab-case, and it does not change when the subject is extended.
- ADR numbers are zero-padded to four digits and never reused. Read the existing `docs/adr/`
  directory to find the next one.

## Front matter

Every artifact opens with the same block so a reader knows its state without reading the body. A
`TBD` always carries the name of whoever can resolve it; a bare `TBD` is a hole nobody owns:

```yaml
---
title: <one line>
status: DRAFT | IN REVIEW | APPROVED | SUPERSEDED
owner: <person>
approver: <person, or "TBD (ask <person>)">
created: YYYY-MM-DD
updated: YYYY-MM-DD
ticket: <id or URL, or none>
---
```

In this block `status` is the approval state and nothing else. Two kinds add fields. A reference
document in a project whose profile says `Contract: first` also carries `implemented`, defined under
When the contract comes before the code in `shared/spec-docs.md`. A `screen` document carries
`implemented` under either `Contract` line, per The `screen` kind in that file, and the four
`design_*` fields of What a read records in `shared/design-sources.md`.

A reference document written in a project's own shape keeps that shape's front matter beside this
block, and the fields of this block it may never yield or map are listed under Front matter under a
project shape in `shared/spec-docs.md`.

One kind drops a field. A reference document, of any kind `shared/spec-docs.md` covers, carries no
`ticket`, whoever writes it: `atk:spec`, or a person updating it by hand per
`shared/finalize-steps.md`. It is updated in place by every change to its subject over the life of the project, so one
ticket in its front matter reads as though the whole document belonged to that ticket, and a list of
them is a history the document does not keep. The ticket links to the document instead, and
`git log` says which change touched which line. A `ticket` in a document whose front matter is this
block alone, with the `implemented` and `design_*` fields its kind adds, as an earlier run left it, is this block's and goes; one in front matter that carries
fields of the project's own, written by hand or from its template, is the project's field and is
kept.

A finding or a defect with no issue of its own is referenced by the record that holds it and its ID,
`<record path>#<ID>`: `#D2` of an `atk:qa` run record, `#SF1` of an `atk:security` record. Several
references are separated by commas. A record that is not committed has no path a reader can follow,
so `ticket` is `none` and the body names the ID and the record's date instead: a path to an
uncommitted file breaks for everyone but its author.

The same holds for a path cited anywhere in the body of a committed artifact. Before citing a file,
check that a reader of the pull request can reach it: it is inside this repository, not ignored, and
committed, or committed in the same change. `git check-ignore -q` on its path answers the first two,
not `-v`, which exits 0 on a path a negated pattern re-includes, per Persistence above:
exit 0 means ignored, exit 1 means not ignored, and exit 128 with `is outside repository` means the
file sits in another repository, as a design in the parent does for a member repository, which a
reader of this one cannot follow either. Exit 1 alone does not make a file reachable, since an
untracked file is not ignored either. Where the file cannot be reached, cite what the reader can reach
instead, usually the ticket the file was written for, and drop the section numbers and question IDs
that only that file resolves. Ask the person running the skill which source stands in when none is
obvious. A design document and an ADR are the cases that matter, since a project may keep both out
of its repository while its reference documents are committed.

## Before writing

Read the file if it already exists and update it in place. Do not overwrite an `APPROVED` artifact:
supersede it, link the replacement, and say which decision changed.

A record whose file name carries the time, the `atk:qa` run record among them, is never updated as an
existing file, apart from the two exceptions below: an existing path means a second file, not an
edit. Where a skill names a narrow change
it may make to one of its own records after writing it, a pointer or a redaction such as the `Ticket`
cell and the redaction of a run record, that change is the only one, and it is allowed at `APPROVED`
too, because it changes nothing the record found. The answer lines `atk:spec` adds to the profile
are the same kind of narrow change, per `shared/project-profile.md`.

Until a record is committed it may still be corrected, and each correction is named in the session:
a citation that proves wrong, a path, a count. A correction fixes what the record got wrong about its
own evidence and never rewrites what it found; something that happened after it was written, a
finding fixed in the same session, is added beside what it found, in the place its skill names. From
the commit on, every rule above holds, and "once written" in a skill's own file means once committed.
A later run of the same skill over the same subject still writes a new file rather than correcting
an earlier one, whether or not that one was committed, apart from the two exceptions below.

The no-overwrite rule is about records. A reference document is updated in place by design, and
superseding one would leave the project holding two files that both claim to describe the same live
endpoint. Its front matter goes back to `IN REVIEW` when an update changes what it promises.

A plan directory rarely collides, because its name carries the time, and where it does the suffix
under Naming applies, so updating in place cannot happen by accident there. Planning the same work
again therefore has to supersede by hand: set the old index `status` to `SUPERSEDED`, link the new
directory from it, and link back. Otherwise the
project accumulates plans that all look current.

Two narrow exceptions to the no-overwrite rule. The first, for plans. `atk:plan --answer` and
`atk:plan <plan-path> --challenge` edit an `APPROVED` plan in place while none of its phases is
`done` or `in progress`, and move its index back to `IN REVIEW` with the same approver, who reads it
again. Nothing has been built from it yet, and a new directory for every recorded answer would leave
a chain of plans for one piece of work. Once a phase has started, both supersede it as above.
`skills/plan/references/answer-mode.md` holds the procedure.

The second, for a design and its ADR. While the design is `DRAFT` or `IN REVIEW`, `atk:design-doc`
edits both in place, committed or not, in a later session too, though the design's name carries the
time: review is where a design changes, an answer to its open questions, an option a reviewer asked
for, a decision settled in review, and a new file for each would leave a chain of designs for one
decision with no reviewer sure which one is in review. From `APPROVED` neither is edited, and a
changed decision supersedes them as above. An ADR written alone by `--adr` follows the same rule by
its own status. `skills/design-doc/references/answer-mode.md` holds the procedure for answers.

Every record is superseded as the paragraph on planning the same work again says, above, not only
plans. A design that replaces an earlier design, a requirement document rewritten after the scope
was renegotiated: the old file keeps its content, takes `SUPERSEDED`, and carries the link to what
replaced it. Two files that both read as current is the failure this prevents, and it costs two
links.
