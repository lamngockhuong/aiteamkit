# Artifact paths, the rare cases

What `shared/artifact-paths.md` leaves out: the cases an ordinary run does not meet, and the reasons
behind its rules. A run opens one section of this file, when the table in `shared/artifact-paths.md`
or a citation sends it there. `shared/artifact-paths-details.md` is
`../../shared/artifact-paths-details.md` relative to a skill file.

## A project that spans several repositories

Where the shape in `.atk/profile.md` names member repositories, the docs root hangs off the project
root, and that is where an artifact about the project goes: the requirements, the design and its
ADR, the breakdown, the estimate, the retro, the release record, the security record and the threat
model, the incident record, the runbook, the onboarding documents, the conventions, the master test
plan, the reference document of any contract two members share, the run trace of every skill, and
the comparables snapshot of `estimate`, whose `git` checks run in the repository that holds that
root, `git -C <its directory>`, never in the member the session started in. One tree, read by every
team.

Under `parent + members` that tree is in the parent repository, which is what the parent repository
is for, and it is committed like any other document. Under `workspace` the project root belongs to
no repository, so the tree there is tracked by nothing: the same price the profile pays under that
shape, per Projects that span several repositories in `shared/project-profile.md`. Name it before
writing rather than after, and say the same thing the profile's own paragraph says, that a workspace
root made into a repository ends it for good. Do not quietly promote one member's docs tree into the
project's: a document about the whole project sitting in one team's repository is a document the
other teams will not think to look in.

An artifact that is the evidence for one change is the exception, because it travels in the pull
request carrying that change and a pull request cannot reach outside its own repository. The
implementation record, the fix report, the verification record, the review report and the shipping
record are written into the docs root of the repository the change is in, resolved there by the same
order as Root in `shared/artifact-paths.md`.

A member with a docs root of its own, recorded in the `Docs` section of the profile, uses it. A
member with none falls back to the project docs root rather than creating a tree the team never
asked for, which replaces the last step of that order for that member. Say what the fallback costs
before writing rather than after: the artifact lands in a second repository, so it cannot be in the
pull request the reviewer is reading, and only a link joins them. `shared/finalize-steps.md` owns
that link.

`atk:plan` writes under `plans/` at the project root and not at the member's, because one plan may
cover several members. Each step names the repository it touches, which is the same information a
per-member directory would carry and in the place the step is read.

## A root partitioned by language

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

In a partitioned tree the language a run writes in chooses the branch, rather than changing the
language of the file at one fixed path. A run writing Vietnamese puts it at `docs/vi/onboarding.md`;
it does not write Vietnamese to `docs/onboarding.md`, which is the path that tree reserves for the
authored language. Doing the latter leaves one document that matches no other document in the tree,
and the next person to run the skill cannot tell whether that was a decision or an accident.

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

## The exceptions: `init`, `tailor`, and `plan`

Three skills write **artifacts** outside the docs root, for two different reasons. The collaboration
files of `atk:convention` are a separate case and not counted here: they are the project's files rather than this
kit's, and where they go is the host's decision rather than ours.

`atk:init` writes to `.atk/profile.md`, apart from the answer lines `atk:spec` adds beside its kinds
table, per `shared/project-profile.md`, and `atk:tailor` writes to `.atk/overrides/<skill>.md`.
Every other artifact here is prose a person reads and reviews; these two are read by a skill, and
mixing the two kinds makes the docs tree noisy. Both are committed, except under the `workspace`
shape, where the project root belongs to no repository and nothing tracks either of them, and except
where the repository refuses the file. `shared/project-profile.md` and `shared/project-overrides.md`
explain the rest, including what separates the two files and, under "When the repository will not
take the file", what a refusal costs.

The override file is named after the skill it belongs to, with no date and no ticket, for the reason
a reference document is: the next person looks for the skill, not for the sprint in which somebody
decided to change it.

`atk:plan` writes a directory under `plans/` at the project root, not under the docs root, and
names it `<YYMMDD-HHMM>-<slug>` rather than by ticket. Both choices exist so the output sits where
other planning tools in the ecosystem already look, and so a project that has a `plans/` tree does
not end up with two of them. The ticket is not lost: it stays in the `ticket:` field of the index
front matter, which is where every other artifact carries it anyway.

A project whose `.gitignore` already covers that directory is saying it does not keep plans. That is
the general case under Persistence in `shared/artifact-paths.md`, and a plan is the sharpest
instance of it, because a plan the rest of the kit believes exists is one every later skill reads
from and nobody will ever find.

A project that keeps its plans somewhere else says so in its `CLAUDE.md` or `AGENTS.md`, and that
wins, exactly as the docs root rule works.

## Files that are not a subject

The `Template` column of the kinds table is empty in the kit and is filled only in the `Docs`
section of `.atk/profile.md`, for a kind the project keeps a template of its own for: a path from
the project root, which `atk:spec` takes the shape from when the directory holds no document yet,
per The project's own shape wins in `shared/spec-docs.md`. The kind name is also the value of
`--kind`, so a kind the project declared is invocable without touching the kit.

Two names in the kind directories are not a subject: `conventions.md` in the `api` directory is the
API conventions document, and `index.md` in the `db` directory is the schema index. Neither is a
resource or a table named after the file, neither is copied as the shape of a resource or a table,
and a skill that lists the documents of the kind reads each as what it is, and reads
`conventions.md` beside an `api` document, since the error body and the meaning of each code live
there. When each is written, and what happens to a file already at either path, is in
`skills/spec/references/api-spec-template.md` and `skills/spec/references/db-spec-template.md`.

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
artifact out of the group Persistence in `shared/artifact-paths.md` puts it in, and it cannot send
one into a directory the project ignores, whatever the row says. A row that reads like a home for
reports, `plans/reports/` being the usual one, is usually the second of those: it is the project's
own working tree, ignored as often as not, and a Record-group artifact written there is a record the
rest of the kit believes exists and nobody can read.

## Placing a kind

The directory is `docs/records/<kind>/` for a record, `docs/derived/<kind>/` for a derived file, and
the top level of the docs root for a reference document.

Three questions place a kind, in this order. Does something else already hold the original, or does
re-running the skill reproduce it? Then it is derived. Otherwise, does it describe a moment, which
its name says by carrying a ticket, a date, a sprint, or a version? Then it is a record. What is
left describes the system as it currently is, or as it is agreed to be, and that is reference.

The question about the name is the one that settles the cases people argue about. `docs/qa/` is
named after the feature, or the project for the master test plan, rather than the sprint, and a
regression suite is updated when the feature changes rather than written again, so test cases are
reference and sit at the top level.

One exception, and it is deliberate. ADRs stay at `docs/adr/` although they are records and are
never edited once approved, because people browse that directory the way they browse reference:
numbered, one line per decision, the short permanent form of a design document that has grown
long. Burying it one level down hides the thing most likely to be looked up.

A project that already keeps these kinds at the top level of its docs root keeps them there. The
grouping is the kit's default for an empty tree, not a move to perform on a project that has been
writing to `docs/design/` for a year, and splitting a directory in half is worse than either shape.

Every file in the first two groups is committed, the same as `.atk/profile.md`, except
under the `workspace` shape, where nothing tracks it, and where the repository refuses the file.

Only the first two groups raise the question of an ignored path. A project that has ignored
`docs/derived/` is doing what the group already allows, so there is nothing to say and nothing to
ask.

The split is why `docs/records/design/<YYMMDD-HHMM>-<ticket>-<slug>.md` and `docs/api/<resource>.md` are
two documents rather than one. A design argues for a change and cites the code as it stood before
it; the day the change merges, that citation stops being true and the document becomes an account of
a decision. The reference document begins where the design ends, and from then on it is the code
that has to keep up with it, or it with the code.

## What losing a derived file costs

`docs/derived/` is the only part of the tree a project may leave untracked, and nothing in the chain
breaks if it does: the implementation record and the shipping record are copies of what lives on the
pull request, a catchup brief is rebuilt by running `atk:catchup` again, a review report by running
`atk:review` again, or `atk:plan --review` where what was reviewed was a plan, or `atk:qa --review`
where it was a cases file, or `atk:intake --review` where it was a requirement, a feedback record is a copy of what was filed with whoever owns the skill
it is about, and a setup-defect report is rebuilt by running `atk:onboard` again against the
repository as it stands then. The triage report and the run log of `atk:run-cases` hold the detail
behind a run record whose `In short` already lists what they would be needed for, except where no
record followed them: a dry run, a harness with no automation for the run's client, a run where no
case ran, or a run that stopped before it wrote one. Then the triage report holds the only written
copy of the agreed scope, and the run log the only list of what the run may have created on the
environment, and both are kept until a person has acted on them. Screenshots under its `evidence/`
directory are the only copy until the person who started the run confirms them, and they are never
committed while they wait. A record nobody has filed yet is the only copy there is, and a review run
without `--comment` posts nothing, so its report is the only written copy until it is rebuilt; both
are a reason to keep the directory rather than a break in the chain. A run trace is read only to
improve a skill, so losing one costs that evidence and nothing downstream. The document-mode page of
`atk:catchup` is an explanation rebuilt by running the skill again, and no later run reads it:
`atk:fix --findings` walks only the page its own `atk:catchup` call returns in the same session.
Twelve skills read one of the other kinds: the progress log, the run log of `atk:run-cases`, the
review report, the run trace, and the comparables snapshot. `atk:fix`, `atk:verify`, `atk:implement`
and `atk:orchestrate` each read their own unfinished progress log, per `shared/progress-log.md`, and
`atk:orchestrate` its job result files with it. `atk:run-cases` reads the run log of an earlier run
of the same cases file, to offer the cases it deferred and to name data created with no record after
it; where that run wrote a record, the record lists the same. Five more read the review report: a
second `atk:review` over the same target reads the newest one for that target, and on a pull request
the newest `atk:review` summary posted there beside it, to carry its finding identifiers forward,
and starts numbering at 1 and says so only when there is neither; `atk:plan --review`, `atk:qa
--review` and `atk:intake --review` each read the newest report for the same plan, the same cases file
or the same requirement, whatever its date, for the same reason; and `atk:convention` reads the `Convention gaps` section of the reports written
for the project, per Keeping them in step in `shared/review-checklist.md`. `atk:fix`, already
counted, also reads a review report it is given under `--findings`, to walk its findings with their
author. And `atk:tailor --feedback --runs` reads the run traces of one skill, to count what repeats
across its runs, and removes old ones only as Retention in `shared/run-trace-details.md` says.
`atk:estimate` reads the comparables snapshot its earlier runs left for the same tracker and
project, to refresh it from what changed and to fall back to it when the tracker is down, per
`skills/estimate/references/comparables-pool.md`. Nothing else reads any of them. Losing a progress
log costs the ruled-out work, done again, and losing a report costs a set of identifiers, unless a
`--comment` run posted them, a list of gaps the next review raises again, and the walk of `atk:fix
--findings` on a review never posted, rather than a step in the chain. Losing the comparables snapshot
costs the next run one full read and, while the tracker is down, its fallback. The delivery report is
rebuilt by running `atk:security --delivery` again, the owner's answers asked again with it, and is
deleted before a handover by copy or archive. A team that wants a smaller
repository adds one line to `.gitignore`; a team that wants the copies keeps them. The kit writes no
other artifact meant to stay untracked. Six derived kinds are never staged whatever the project does
with the directory: the progress log, held out by a line in the local exclude file, per `shared/progress-log.md`, the rest of its
run directory by the staging rule of `shared/finalize-steps.md`, or for `atk:orchestrate`'s whole
run directory by its own ignore file; the run trace, held out by an ignore file in its own
directory, per `shared/run-trace.md`; the document-mode page of
`atk:catchup`, held out by an ignore file holding `*` in that directory, per
`skills/catchup/references/document-explainer.md`; the comparables snapshot of `atk:estimate`, held
out by an ignore file in its own directory, per `skills/estimate/references/comparables-pool.md`;
the delivery report of `atk:security` with its detail file, held out by an ignore file in their own
directory, per `skills/security/references/delivery-readiness.md`, since a list of what leaks must
not be delivered with the leak; and the media directory of a run, held out by an ignore file in its
own directory, per Where media goes in `shared/before-after-evidence.md`, since a recording or a raw
log can catch what the mask did not.

## Sorting dated names

A name written before the time was added sorts before every timed name of its day: the day is the
`YYMMDD` it carries, or the `created` date in its front matter when it carries a ticket and no date
at all. Two such names of one day sort by name.

Two artifacts of one kind written on one day are common; two written in one minute are not. A name
carries no time zone. A team spread across zones should know that two names written within the
difference between its zones can sort out of order; nothing else depends on the zone.

## Why the rules are what they are

- **The ignore check takes the file's path**, not its directory's, because a pattern ending in `/`
  matches only a directory, and git cannot tell that a directory not created yet is one unless given a
  path inside it. It also sees `.git/info/exclude` and the user's global excludes, which a reading of
  `.gitignore` misses.
- **Planning the same work again always supersedes**, since the new plan gets its own directory and the
  old one would go on reading as current beside it.
- **The team hears of an ignored path before the file is written.** A run that discovers it at the
  commit has already made that choice on the team's behalf, and the artifact it wrote is a record the
  rest of the kit believes exists and nobody will ever read.
- **A document of a `spec` kind carries no `ticket`.** It is updated in place by every change to its subject
  over the life of the project, so one ticket in its front matter reads as though the whole document
  belonged to that ticket, and a list of them is a history the document does not keep. The ticket links
  to the document instead, and `git log` says which change touched which line.
- **A reference document is named after its subject**, one file per resource, table, feature, screen or
  skill, because the next person looks for the subject rather than for the sprint it was built in. That
  holds for `atk:spec`, `atk:tailor` and `atk:onboard`, for the test plans and the cases file of
  `atk:qa`, whose run records and review reports are dated like any other, and for the threat model of
  `atk:security`.
- **A committed artifact cites only what a reader can reach**, because a path to an uncommitted file
  breaks for everyone but its author. A design document and an ADR are the cases that matter, since a
  project may keep both out of its repository while its reference documents are committed.
- **A record's narrow change is allowed at `APPROVED`** because it changes nothing the record found. The
  answer lines `atk:spec` adds to the profile are the same kind of change, per
  `shared/project-profile.md`.
- **A reference document is not superseded by an update**, since that would leave the project holding two
  files that both claim to describe the same live endpoint.
- **What replaces an artifact links to it, and the old one says it is superseded**, since two files that
  both read as current is the failure this prevents.
- **An approved plan nobody has started is edited in place**, because nothing has been built from it yet,
  and a new directory for every recorded answer would leave a chain of plans for one piece of work.
  `skills/plan/references/answer-mode.md` holds the procedure.
- **A design in review is edited in place**, though its name carries the time: review is where a design
  changes, an answer to its open questions, an option a reviewer asked for, a decision settled in
  review, and a new file for each would leave a chain of designs for one decision with no reviewer sure
  which one is in review. `skills/design-doc/references/answer-mode.md` holds the procedure for answers.

### Collaboration files

`atk:convention` may also write `CONTRIBUTING.md`, the pull request template, and `CODEOWNERS`, each
at the location its host reads, per `shared/host-file-locations.md`, and never into the docs tree
`shared/artifact-paths.md` governs. They are the project's own collaboration files rather than
artifacts of this kit: none carries the front matter block, `CODEOWNERS` is not Markdown at all, and
the persistence groups do not classify them. What they do share with every group is that they are
**committed**: the team owns them afterwards the way it owns its linter config, and updates them the
way it updates one. `--out` does not move them, because a host reads them where it reads them and
nowhere else. `skills/convention/references/collaboration-files.md` holds the rest, including that
they are offered and picked rather than created.

### The rest of a row

What a row of Default paths in `shared/artifact-paths.md` leaves to the file that owns it:

- `tailor`: a skill name is flattened so a namespace becomes `<namespace>-<skill>` and no name a
  person typed can write outside the directory.
- `catchup`: the document-mode page is held out of git by an ignore file holding `*` in its
  directory, per `skills/catchup/references/document-explainer.md`.
- `estimate`: two epics estimated in one minute get two names, and two runs that still collide take
  the next free suffix. `<ticket>` is left out for several tickets, a backlog document, or none. The
  snapshot is derived and never staged, per `skills/estimate/references/comparables-pool.md`, and
  stays under the docs root under `--out`, where the next run finds it.
- `orchestrate`: the run state holds its progress log in the coordinator's tree and one result file
  per job in that job's worktree, held out of git by an ignore file in `docs/derived/orchestrate/`,
  per `shared/progress-log.md`.
- `run-cases`: a recording of a failing case stays in its `media/` directory and is never moved
  beside the record.
- `security`: the `--delivery` directory is held out of git by an ignore file holding `*`, confirmed
  with `git check-ignore -q` before either file is written, and neither file is ever offered to be
  committed.
- `help` writes no file because everyone its answer is for is present.
