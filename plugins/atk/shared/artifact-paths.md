# Artifact paths

Where every `atk` skill writes its files, under what name, and what may be done to them afterwards.
`shared/artifact-paths.md` is `../../shared/artifact-paths.md` relative to a skill file.

An ordinary run needs this file alone. When a case below arises, open only the section it names:
it is in `shared/artifact-paths-details.md` unless a file is named.

| Case | Section |
|------|---------|
| The profile's `Shape` names member repositories | A project that spans several repositories |
| The docs root, or a directory in it, is named after a language code, `ja/` or `vi/` | A root partitioned by language |
| A kind directory, below, holds `conventions.md`, `index.md`, a file the profile names as a `Template`, or one with `template` in its name | Files that are not a subject |
| Someone asks why `init`, `tailor` or `plan` writes outside the docs root | The exceptions: `init`, `tailor`, and `plan` |
| A kind of file has no row below | Placing a kind |
| A file under `docs/derived/` is to be deleted, or someone asks what it is for | What losing a derived file costs |
| Names are put in order and one carries no time | Sorting dated names |
| Someone asks why a rule or a row is as it is | Why the rules are what they are |
| The skill is `fix`, `verify`, `implement` or `orchestrate`, which keep a progress log | `shared/progress-log.md`, the whole file |

## Root

Every file goes into the **target project**, never into the kit, and is Markdown unless its row says
otherwise. The docs root is the first of these that exists: the one its `CLAUDE.md` or `AGENTS.md`
names, an existing docs folder with the same shape, then `docs/`. Never create a second parallel
tree beside one that already exists. The root hangs off the project root, per Where the project root
is in `shared/project-profile.md`: in a project of one repository, the repository root.

## Default paths

| Skill | Default output |
|-------|----------------|
| every skill | a run trace, which is not an artifact, per `shared/run-trace.md` |
| `help` | No other file: the answer is given in the session |
| `orchestrate` | `docs/records/orchestration/<YYMMDD-HHMM>-<ticket>-<slug>.md`, one per approval, never edited once committed: a later approval is a new record linking the one before; its run state at `docs/derived/orchestrate/<run-id>/` |
| `init` | `.atk/profile.md` |
| `tailor` | `.atk/overrides/<skill>.md`; a `--feedback` record at `docs/derived/feedback/<skill>-<YYMMDD-HHMM>.md`, everything in the skill name that is not a letter, a digit or a hyphen flattened to a hyphen |
| `intake` | `docs/records/requirements/<YYMMDD-HHMM>-<ticket>-<slug>.md` |
| `catchup` | `docs/derived/catchup/<YYMMDD-HHMM>-<ticket>-<slug>.md`; in document mode, a temporary page at `docs/derived/catchup/documents/<YYMMDD-HHMM>-<slug>.md`, never offered to be committed |
| `estimate` | `docs/records/planning/estimate-<YYMMDD-HHMM>-<ticket>.md`, `-<ticket>` the epic when the run was given one, the ticket when it was given exactly one, left out otherwise; the comparables snapshot at `docs/derived/estimate/comparables-<tracker>-<project>.tsv`, which `--out` does not move |
| `design-doc` | `docs/records/design/<YYMMDD-HHMM>-<ticket>-<slug>.md`, ADR at `docs/adr/NNNN-<slug>.md`; under `--spike`, `docs/records/design/<YYMMDD-HHMM>-<ticket>-spike-<slug>.md` and no ADR |
| `spec` | One file per subject, per the kinds table below; `docs/api/conventions.md` (read beside any `api` document) and `docs/database/index.md` where the kit's template is the shape or the project already keeps one |
| `breakdown` | `docs/records/planning/breakdown-<epic>.md` |
| `convention` | `docs/standards/`, an `index.md` plus one `<tech>.md` per technology and a `<layer>/<tech>.md` where its rules differ by layer, for a project with nothing written; `docs/conventions.md` where the kit wrote one before; on request `CONTRIBUTING.md`, the pull request template and `CODEOWNERS`, where the host reads them, per `shared/host-file-locations.md`, which `--out` does not move |
| `plan` | `plans/<YYMMDD-HHMM>-<slug>/` at the project root, or where the project's `CLAUDE.md` or `AGENTS.md` keeps plans, holding `plan.md` and one file per phase; under `--review` no plan file, and a report at `docs/derived/reviews/plan-<slug>-<YYMMDD-HHMM>.md` |
| `implement` | The code; its record is the pull request body, with an optional copy at `docs/derived/implementation/<YYMMDD-HHMM>-<ticket>-<slug>.md` |
| `fix` | `docs/records/fixes/<YYMMDD-HHMM>-<ticket>-<slug>.md` |
| `verify` | `docs/records/verification/<YYMMDD-HHMM>-<ticket>-<slug>.md`, screenshots in the directory of the same name without `.md` beside it |
| `review` | `docs/derived/reviews/<pr>-<YYMMDD-HHMM>.md`, on every run, `<pr>` replaced as `## Output` of `atk:review` says where the target is not a pull request; under `--comment` the findings also go to the pull request |
| `qa` | `docs/qa/master-test-plan.md`, one per project, under `--master`; `docs/qa/test-plan-<slug>.md`; `docs/qa/test-cases-<slug>.md`, and a `.csv` of the same name when exported, committed and regenerated with its source, never edited; under `--record` and `--retest`, `docs/records/test-runs/<YYMMDD-HHMM>-<ticket-or-slug>-<scope>.md`, never written over, changed once committed only in its `status`, the `Ticket` cells `--bug` sets, and a recorded redaction; under `--review`, no cases file, and a report at `docs/derived/reviews/qa-cases-<slug>-<YYMMDD-HHMM>.md` |
| `run-cases` | `docs/records/test-runs/<YYMMDD-HHMM>-<ticket-or-slug>-ids.md`, under the rules of a `qa` run record, its evidence in the directory of the same name beside it; the triage report and run log at `docs/derived/run-cases/<run-id>/` |
| `security` | `docs/records/security/<YYMMDD-HHMM>-<ticket>-<slug>.md`, or `docs/records/security/<version>.md` for a release scope; `docs/security/threat-model-<slug>.md` under `--threat-model`; under `--delivery`, `<run-id>-report.md` and `<run-id>-detail.tsv` in `docs/derived/security/delivery/`, only behind the checks of `skills/security/references/delivery-readiness.md`, and no record unless the person asks for one |
| `git` | The commits and the pull request; an optional shipping record at `docs/derived/shipping/<YYMMDD-HHMM>-<slug>.md` |
| `release` | `docs/records/releases/<version>.md` |
| `incident` | `docs/records/incidents/<YYMMDD-HHMM>-<slug>.md`, runbook at `docs/runbooks/<slug>.md` |
| `retro` | `docs/records/retros/<sprint-or-date>.md` |
| `onboard` | `docs/onboarding-<role>.md` under `--role`, `docs/onboarding.md` without it; a defect found in a setup step at `docs/derived/onboarding/setup-defects.md` |
| `handover` | `docs/records/handover/<YYMMDD-HHMM>-<from>-to-<to>.md` |

Recordings, raw output and scripts of a `fix`, `verify` or `run-cases` run go to
`docs/derived/<skill>/<run-id>/media/`, per `shared/before-after-evidence.md`. `--out <path>`
overrides the default on every skill but `help`. A project that already keeps a kind at the top level of
its docs root, `docs/design/` for one, keeps it there: nothing is moved and no directory is split.

The kinds of `spec`, whose names are the values of `--kind`. The `Docs` section of `.atk/profile.md`
may change a row, add one, or name a template of the project's own for one, and wins. A `Docs` row
says where a kind lives and nothing more: it moves no artifact out of its group under Persistence, and
sends none into a directory the project ignores.

| Kind | Directory | One file per | Template |
|------|-----------|--------------|----------|
| `api` | `docs/api/` | resource | |
| `db` | `docs/database/` | table | |
| `feature` | `docs/features/` | feature | |
| `screen` | `docs/screens/` | screen | |

## Persistence

| Group | Which | After the merge |
|-------|-------|-----------------|
| Reference | the `spec` kinds, `docs/qa/`, `docs/security/`, `docs/standards/`, `docs/conventions.md`, the onboarding documents, `docs/runbooks/`, `.atk/` | Committed, and updated in place: it says what the project does today, or under `Contract: first` what it is agreed to do, so a stale line is wrong rather than old |
| Record | every kind whose default is under `docs/records/`, wherever the project or `--out` puts it, and the ADRs | Committed, and left alone, per Before writing: it describes a moment |
| Derived | every kind whose default is under `docs/derived/`, likewise | Safe to delete, except an only copy, such as a `run-cases` run log with no record; a project may leave it untracked |

Never staged, whatever the project does with `docs/derived/`: a progress log and its run directory, a
run trace, the document-mode page, the comparables snapshot, the delivery report and its detail file,
a `media/` directory, and the `evidence/` of a `run-cases` run until a person confirms it. The file that
owns each says how it is held out of git.

A plan under `plans/` is checked like the first two groups, below, and superseded like a record.

**Is the path ignored?** Before writing a Reference or Record file, or a plan, run `git check-ignore -q <file>`
on that file's own path, not its directory's, and judge by the exit status: 0 is ignored, 1 is not.
Where it is ignored, the project's choice wins, but the team hears it first: name the directory
before writing, say the artifact will be neither staged nor in the pull request, and let
the team decide whether to track it, put it elsewhere, or write it there anyway. To name the pattern,
run `git check-ignore -v <file>` afterwards and read its output, never its exit status, which is 0 on
a path a pattern starting with `!` re-includes. Where the file's directory belongs to no repository,
nothing tracks it either: say so before writing, the same way.

## Naming

- `<YYMMDD-HHMM>` is from `date +%y%m%d-%H%M`, or `Get-Date -UFormat "%y%m%d-%H%M"` on
  Windows PowerShell, in the machine's local time, never guessed. A sprint in the place of
  `<sprint-or-date>` carries no time. `<run-id>` is `<YYMMDD-HHMM>-<slug>`, the time the run started
  and the slug of its subject, with the next free suffix where that directory exists; `run-cases` adds a
  handle, per its own file.
- `<ticket>` is the key: `PROJ-12` as it is, `#12` as `12`, a link as the key it points at, anything
  else flattened to a hyphen. No `#` or `/` reaches a name. With no ticket, `<ticket>-` is left out.
- `<slug>` is lowercase kebab-case from the title, six words at most. A reference document is named
  after its subject, in kebab-case too, with no ticket and no date, and keeps the name when the subject grows.
- **A path that already exists is not taken by a new artifact** of a kind that is never written over, a
  record whose name carries the time and a plan directory among them: add the next free suffix, `-2`,
  `-3`, before `.md` or at the end of a directory name.
- ADR numbers have four digits and are never reused: read the directory for the next one.
- A lookup by shape accepts `YYMMDD` as well as `YYMMDD-HHMM`. Names sort by date and time, then by
  suffix, the unsuffixed name first, whatever order a directory listing shows.
- A date inside a document is `YYYY-MM-DD`; a time of day there carries its offset, `10:51 +07:00`.

## Front matter

Every artifact opens with this block; the files `convention` writes where the host reads them are the
project's own, not artifacts, and carry none. A `TBD` always names who can resolve it:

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

`status` is the approval state and nothing else. A document of a `spec` kind differs, whoever writes it:

- It carries no `ticket`, since many tickets change it. One left in a front matter that is this block
  alone, with the fields its kind adds, is removed; one beside fields of the project's own is kept.
- It adds `implemented` under `Contract: first` and on every `screen`, and keeps a project's own front
  matter beside this block, both per `shared/spec-docs.md`. A `screen` also adds the `design_*` fields of
  `shared/design-sources.md`.

A finding with no issue of its own is referenced as `<record path>#<ID>`, several separated by commas.
Where that record is not committed, `ticket` is `none` and the body names the ID and the record's date.

**Before citing a file in a committed artifact**, check that a reader of the pull request can reach
it: inside this repository, not ignored, and committed, or committed in the same change.
`git check-ignore -q` exits 0 on an ignored path, 1 on one that is not, untracked files included, and
128 with `is outside repository` on one in another repository. Where it cannot be reached, cite what
can be, usually the ticket it was written for, without the section numbers and question IDs only that
file resolves, and ask the person running the skill when no source is obvious.

## Before writing

Read the file if it already exists and update it in place, within these limits:

- **An `APPROVED` artifact is not overwritten.** Supersede it, as below. A reference document is the
  exception: it is updated in place by design, and its `status` goes back to `IN REVIEW` when an update
  changes what it promises.
- **A record whose name carries the time is never updated as an existing file**: an existing path means
  a second file, not an edit. The narrow change its own skill names after writing it, such as the
  `Ticket` cell or the redaction of a run record, is the only one, and is allowed at `APPROVED` too.
- **Until a record is committed it may still be corrected**, each correction named in the session. A
  correction fixes what the record got wrong about its own evidence, a citation, a path, a count, and
  never rewrites what it found; what happened after it was written is added beside that, in the place
  its skill names. From the commit on, the limits above hold, and "once written" in a skill's own file
  means once committed. A later run of the same skill over the same subject still writes a new file,
  whether or not the earlier one was committed.

Two exceptions to these limits:

- **A plan.** `atk:plan --answer` and `atk:plan <plan-path> --challenge` edit an `APPROVED` plan in
  place while none of its phases is `done` or `in progress`, and move its index back to `IN REVIEW` with
  the same approver. Once a phase has started, both supersede it.
- **A design with its ADR, and a requirement.** At `DRAFT` or `IN REVIEW`, `atk:design-doc` edits the
  first two in place and `atk:intake --decide` the third, committed or not, in a later session too. From
  `APPROVED` none is edited. An ADR written alone by `--adr` follows the same rule by its own status.

**To supersede**, any record and any plan: the old file keeps its content, takes `status: SUPERSEDED`
and links its replacement, and the new one links back and says which decision changed. Planning the
same work again always needs it.
