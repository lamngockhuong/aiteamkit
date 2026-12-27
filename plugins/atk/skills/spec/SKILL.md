---
name: spec
description: >
  Write and keep current the reference documents a team reads long after the work merged: the API
  contract per resource, the schema per table, the behaviour of a feature, and a screen's components
  as its Figma design draws them. Also reports where they drift from the code, and a screen from its
  design. In a contract-first project, writes them from the design before the code exists. Use when
  a project has no written contract, when a merged change left one behind, or when the contract has
  to exist before the code. Triggers on: "spec", "api spec", "database spec", "feature spec", "spec
  drift", "document this endpoint", "is the doc still true", "api docs before the code", "contract
  first", "screen spec", "screen spec from Figma", "/atk:spec".
argument-hint: "[subject] [--kind api|db|feature|screen] [--from <design-path>] [--design <figma-url|image-dir>] [--sync] [--check] [--lang <code>] [--out <path>]"
---

# Reference Specs (`atk:spec`)

Owns the document somebody opens to answer "what does this endpoint do today", or, in a project whose
profile says `Contract: first`, "what is this endpoint agreed to do". It carries no options, and in
the kit's own shape no history: it describes the system as it currently is or is agreed to be, which
is why a stale line in it is wrong rather than merely old, and why it is updated in place forever
instead of being superseded. `shared/spec-docs.md` holds what separates it from a design document, what changes under
`Contract: first`, and the obligation that keeps it true.

## Scope

Handles: writing and updating reference documents for API contracts, database schema, feature
behaviour, and screens, the last from a Figma design or the images exported from it; taking their shape from the documents a project already keeps; under `Contract: first`,
writing them from a design before the code exists and moving them onto the code as it lands; folding
a merged change into them; and reporting where they and the code disagree.

Does NOT handle: choosing an approach or weighing options (`atk:design-doc`, which decides and then
stops); turning a request into requirements (`atk:intake`); reviewing one change (`atk:review`);
generating OpenAPI documents, DDL, or migrations. It writes prose a person reads and never executes
a schema change.

It also does not decide that the code is wrong. A drift finding says the two disagree and which side
moved. Which of them changes is a decision, and decisions belong to the approver below.

## Roles

Dev authors, and BrSE/BA authors a `screen` document as often as Dev does. Tech Lead approves the
`api` and `db` kinds, because both are contracts other people work against. BrSE/BA approves the
`feature` and `screen` kinds, because each states what the product does for a user or asks of one,
and that is a business claim rather than a technical one. See `shared/team-roles.md`.

The approver differs by kind, so a run covering two kinds produces two documents with two approvers.
Never one document with a shared one.

## Invocation

```bash
/atk:spec <subject>               # Write or update the document for one subject
/atk:spec <subject> --kind api    # Say which kind when the subject alone is ambiguous
/atk:spec <subject> --from <design-path>  # Contract-first: write it from the design, and any it makes untrue on a yes
/atk:spec <screen> --kind screen --design <figma-url>  # Write or update a screen spec from a Figma frame or section
/atk:spec <screen> --kind screen --design <image-dir>  # The same from exported images, where Figma is out of reach
/atk:spec <screen> --kind screen  # Update a screen spec from the design it already records
/atk:spec --sync                  # Fold the change on the current branch into the documents it touched
/atk:spec --check                 # Report drift between the documents and the code, change nothing
/atk:spec --check --kind db       # Limit the drift report to one kind
/atk:spec --lang vi               # Write the document in Vietnamese
/atk:spec --out <path>            # Override the resolved path
```

## Workflow

```
[1. Resolve kind and file] -> [2. Take the shape] -> [3. Read the source] -> [4. Write] -> [5. Report]
```

Before step 1, read `.atk/overrides/spec.md` when it exists, per rule 7 of `shared/team-roles.md`.
Then, before anything else, create this run's trace, `<docs root>/derived/traces/spec/<run-id>.md`:
read the kit's `shared/run-trace.md` and do what it says before the file, at each step, and at the close.

### 1. Resolve the kind and the file

The kind comes from `--kind`, or from the subject when it is unambiguous: a route or a resource name
means `api`, a table name means `db`, a named capability means `feature`, and a Figma frame or a
screen name or `screen_id` means `screen`. `--design` implies `screen`. Ask when two kinds fit and
the answer changes which directory is written.

Where the subject belongs to one member repository and that member keeps a docs tree of its own,
resolve the directory there: the document then travels in the same pull request as the code, which is
what the sync obligation asks for. A contract two members share belongs to the project docs root.
A project that spans several repositories in `shared/artifact-paths-details.md` owns the split.

Resolve the directory from the `Docs` section of `.atk/profile.md`, falling back to the four default
kinds in `shared/artifact-paths.md`. A kind the project declared there is as valid as the four that
ship with the kit.

The file is named after the subject, never after a ticket or a date. A screen is named by its
`screen_id` where the design carries one, under the file-name rule in One link, several screens in
`shared/design-sources.md`, and a link to a section holding several screens resolves to one file
per screen. Read it first when it exists; this skill updates in place, and the reason is in the
Persistence section of `shared/artifact-paths.md`.

`--from` has two preconditions, checked here before anything is written. The `Contract` line in the
Docs section of `.atk/profile.md` says `first`: a missing line or `TBD` means `code`, per
`shared/spec-docs.md`, and changing it is the Tech Lead's call, so name that person and stop rather
than write a document the project's own rules call stale. And the design is at `IN REVIEW` or
`APPROVED`: a `DRAFT` is not a source, because nobody has been asked to look at it. Where either
fails, say which and change nothing. When both hold, find the documents the design makes untrue,
named or not, and ask which to write too, per `references/affected-documents.md`.

`--design` belongs to the `screen` kind alone. Given with another kind, say that a design is the
source of no other kind, per `shared/spec-docs.md`, and change nothing. `--from` is never a `screen`
source, since a screen spec is written from its design, not from a design document: given with
`--kind screen` or with `--design`, say so and change nothing. On a screen document that exists,
the design is the one its `design_source` and `design_node` record, unless `design_source` starts
with `retired`, so a rerun needs no `--design`,
and `--check` and `--sync` take none: given one, say it is ignored and why. Under `--out`, a link
holding several screens is refused, since one path cannot hold several documents.

### 2. Take the shape

The shape comes from the documents already in the directory, then the template the project names
for the kind in its profile, then the kit's `references/api-spec-template.md`,
`references/db-spec-template.md`, `references/feature-spec-template.md`, or
`references/screen-spec-template.md`, per The project's own shape wins in `shared/spec-docs.md`,
which also holds what a project template may instruct and which files are never copied as a
neighbour. Say in the run summary which source it was, and, where a named template lost to the
documents already there, that it was not applied. The front matter is written whatever the shape,
since it carries the approval state; under a project shape it sits beside the project's own, per the
same file, and the summary says what was added.

### 3. Read the source

A `screen` document takes its source differently from the next two paragraphs: the design, unless
its `design_source` starts with `retired`, in which case the code, and otherwise read
per `shared/design-sources.md`, which applies the connection states of `shared/host-capabilities.md`
to Figma and holds the fallback to exported images and what the read records. Each row cites its node ID. Where the screen's code
already exists, compare each row with the screen's code for its label, required mark, limits, and
transition, to set `implemented` in step 4. The paragraphs on `--sync` below apply to it as well.

Describe what the code does, citing each declaration as `path#name`, never a line, per How a
reference document cites the code in `shared/spec-docs.md`. A scenario a
requirement observed on another system, `SC N.M`, is never a source, not even under `--from`. Do not
describe intended behaviour taken from a ticket, a design document, or a Figma file: those say what
was going to happen, and the gap between them and the code is exactly what this document exists to expose. Where they disagree, that is a
finding for step 5, not something to smooth over while writing.

`--from` is the one exception, and it has two sources, each cited. What the design decided is taken
from the design named, citing its section in place of a code citation. Where a reader of the pull
request cannot reach the design's path, by the test in Front matter in `shared/artifact-paths.md`,
the committed document cannot point there: cite the ticket the design was written for instead. What
the design leaves to the reference document, which under `Contract: first` is the full shape
(fields, types, limits, status and error codes), is asked of the person running the skill, who is
this document's author: list every gap in the turn that asks which other documents to write, per
What is asked in `references/affected-documents.md`, and write each answer as the author's proposal,
citing the author by name, for the approver to accept or change. A gap the author cannot answer
becomes an open question for the document's approver rather than a plausible value filled in. A
ticket or a Figma file is still not a source, even here; the design and its author are, because the
approver reviews both. A ticket cited in place of an unreachable design stands in for the citation
only: what the item says still comes from the design.

For `--sync`, read the diff of the change on the current branch rather than the whole module,
through the `mask` scan of `shared/secret-scan.md`, and touch only what the diff touched, apart from converting line citations per step 4. A sync that rewrites sections the change never reached is an
unreviewable edit wearing a small ticket. On a contract-first document, the sync moves each item the
diff implements from its design citation to its code citation and takes off its not-implemented line, per
`shared/spec-docs.md`; on a document at `no`, it first marks every item the diff does not reach, since
the field stops speaking for all of them. Where the code does something other than what the item
says, the item keeps its mark and the sync reports the difference in its summary as a disagreement
for the document's approver. Outside a `screen` document, which compares its rows with the code on every
write, this is the one place a marked item is compared with its code, which is why `--check` never
reports one as drift, and the sync never rewrites a contract to match the code.

A `screen` document is synced the same way under either `Contract` line, with one difference: an
implemented row keeps its node ID and gains its `path#name` beside it, per The `screen` kind in
`shared/spec-docs.md`, and the sync sets `yes` when the last mark comes off. Where the diff changes
what an implemented row promises, the sync reads the row, opens a question for the BrSE/BA with both
versions, and sets `IN REVIEW`; where `design_source` starts with `retired`, it rewrites the row from
the code instead. When the code moves on its own and When the design is retired, in that file, say
why the two differ.

### 4. Write

Front matter per `shared/artifact-paths.md`, with `approver` set per kind from the Roles section
above, and no `ticket`; under a project shape, beside the project's own fields, with its change
history and version kept true and the kit's own items placed, per `shared/spec-docs.md`. A `ticket`
line an existing document carries is removed where the rest of its front matter is the kit's block
alone, as an earlier run left it, and kept as the project's field otherwise. The removal happens on
any write, `--sync` included: it is front matter, not a section the sync scope protects, and the
summary names each document it was removed from. A `screen` document adds the four `design_*`
fields from the read. An update that changes what the document promises sets `status` back to
`IN REVIEW`; a correction of wording does not.

Any write, `--sync` included, also converts every `path:line` the document still carries into a
declaration citation, across the whole document, per Moving a document off line citations in
`shared/spec-docs.md`: from the commit `git blame` names for each citation, checked against the
sentence that cites it, and never guessed. The conversion leaves `status` as it is, and the summary
counts the citations converted and lists each one left, with its reason.

Where the docs root is partitioned by language and the document has copies in other language branches, an
update that changes what it says carries them in the same run, or names each one left behind and
asks before the run ends, per A root partitioned by language in `shared/artifact-paths-details.md`.

On every kind but `screen`, under `Contract: first` the front matter also carries `implemented`,
set per `shared/spec-docs.md`. `--from` sets `no` on a document it creates. Run again on a document that exists, which is also how a
design that changed in review is carried over, it rewrites every item that cites a design from the
design named, adds the items the design adds, marked unless the document is at `no`, marks the items it changes that are cited to the code,
and leaves the rest as they were. An item citing the ticket in place of an unreachable design counts
as citing the design, and is matched to it by the item itself, the endpoint, the column or the rule,
since it carries no section number to match by. The value is then `no` if no item cites the code, and `partial`
otherwise. `--sync` moves it on as the items land, and sets `yes` in the change that takes the last
mark off, so the value becomes true when that change merges. A document written from a design still `IN REVIEW` says so
under its title, and stays `IN REVIEW` itself until that design is `APPROVED`. Under `Contract: code`
the field is left out, on every kind but `screen`.

A `screen` document always carries `implemented`, under either `Contract` line, per The `screen`
kind in `shared/spec-docs.md`: `no` where the screen has no code, otherwise `partial` or `yes` from
the comparison in step 3. Run again on a screen document that exists, it follows Updating from a changed
design in `references/screen-spec-template.md`, which is read on every such run and not only when
the directory is empty: rows keyed by node ID and only changed rows touched while the document has
never been approved, and every difference turned into an open question for the approver once it
has.

A write of an `api` document keeps `conventions.md` in the `api` directory level with the codes it
cites, and a write of a `db` table keeps that table's row and edges in `index.md` in the `db`
directory, both directories resolved per `shared/artifact-paths.md`, each only where the document
exists or the kit's template is the shape, per `references/api-spec-template.md` and
`references/db-spec-template.md`, and the summary names which was written. The Tech Lead's answer
about such a file, or about a file named like a template, is added to the profile, an `APPROVED`
one included, per `shared/project-profile.md`.

Two rules keep an update honest, and a run on code that has not moved writes nothing, per A run on
unchanged code in `shared/spec-docs.md`:
- Never delete a statement you did not verify. A section about behaviour outside this change stays
  exactly as it is, even when it looks wrong, and goes into the drift report instead.
- Everything the document cannot answer becomes an open question carrying the name of whoever can
  answer it, per rule 1 in `shared/team-roles.md`. A blank is worse than a question, because it reads
  as settled.

### 5. Report

`--check` compares the documents against the code, and a `screen` document against its design as
well, and changes no file, following
`references/drift-check.md`. That file holds the coverage checklist that keeps items from being
quietly skipped, the shape of a finding, and the read-only boundary. Comparing every item with the
code is the wide read of this skill: hand it to an agent, per Reading wide, through an agent in
`shared/host-capabilities.md`, and without one, read inline and say so in the drift report. What
counts as drift in the first place is in `shared/spec-docs.md`, because `atk:review` has to answer it the same way.

Report in the session. Post to the ticket only when asked, and write a file only with `--out`: a
drift report is a record of one moment, and the reference document it is about is the thing meant to
last.

## Output

`docs/api/<resource>.md`, `docs/database/<table>.md`, `docs/features/<slug>.md`, or
`docs/screens/<screen>.md` per `shared/artifact-paths.md`, one file per subject, updated in place;
and `conventions.md` and `index.md` in those directories where step 4 keeps them.

Sections come from the neighbouring document when there is one, then from the template the profile
names for the kind, and otherwise from the kit's template. Diagrams are inline Mermaid per
`shared/diagram-conventions.md`: the schema index's `erDiagram`, and otherwise only where a sequence
or a state machine is genuinely hard to read as prose.

`--check` writes nothing but the run trace unless `--out` is given.

Putting it where the team can see it is `atk:git`, which follows the artifact section of
`shared/finalize-steps.md`: the branch, the commit, and the judgement about whether this one belongs
in a pull request for its approver to read. Whether it is committed at all is the persistence group
it falls into, per `shared/artifact-paths.md`. Every commit of this run goes through `atk:git`, in a
later turn too; where that skill is missing, the `staged` scan of `shared/secret-scan.md` runs
before the commit.

## Ticket

Follow `shared/ticket-adapters.md`. Link the document from the ticket that changed it. The document
carries no `ticket:` field of the kit's, since many tickets change it over its life, per Front
matter in `shared/artifact-paths.md`, which keeps one the project's own front matter carries. A
drift report becomes a comment or an issue only when the user asks, one issue per finding, never
one issue listing everything.

## Definition of done

- [ ] Every code citation names a declaration, or a path where none holds the code, and none carries
      a line number; a `path:line` left from before was converted from the commit that wrote it, or
      listed in the summary with its reason.
- [ ] Every statement about behaviour is read from the code and cited, never copied from a ticket or
      a design document; under `--from`, every statement it wrote cites the design, or the ticket where the design
      cannot be reached, or names its author.
- [ ] `--from` ran only where the profile says `Contract: first` and the design was `IN REVIEW` or
      `APPROVED`, `implemented` is `no` exactly when no item cites the code, and the search for the
      documents the design makes untrue met the items of `references/affected-documents.md`.
- [ ] Under `Contract: first`, `implemented` matches the items: at `no` every item cites the design, the ticket
      standing in for an unreachable design, or its author, and none carries a mark; at `partial` every item without the mark is cited to the code; at `yes` no
      mark is left.
- [ ] The document's shape matches its neighbours when the directory was not empty, and the summary
      says whether the shape was inherited or came from the project's template or the kit's; under a
      project shape, no project field was renamed or removed and no approval was written into one.
- [ ] The file is named after its subject, with no ticket and no date in the name, and its front
      matter carries no `ticket` unless the project's own front matter does.
- [ ] No citation points at a path the project ignores, and every copy of the document in another
      language branch was updated or named to the person running the skill.
- [ ] `approver` matches the kind: Tech Lead for `api` and `db`, BrSE/BA for `feature` and `screen`.
- [ ] A `screen` document records `design_source`, `design_node`, `design_read`, and
      `design_fingerprint`, carries the Ready for dev line and `implemented`, and holds no value the
      design did not show unless it is marked as a proposal with its source; a missing Figma
      connection was reported by its state and did not stop the run.
- [ ] Nothing unverified was deleted; what looked wrong went into the drift report instead.
- [ ] Every open question carries the name of the person who must answer it.
- [ ] What was written holds Rules that hold under any shape in `shared/spec-docs.md`, and the
      conventions document and schema index were kept level, or the summary says why not.
- [ ] `--check` changed no file but the run trace.
- [ ] `--sync` touched only what the change on the branch touched, apart from the front matter
      and the line citations step 4 always converts, and a `ticket` line it removed is named in the summary.
- [ ] A finding that the document never settled was reported as an open question, not as drift.
