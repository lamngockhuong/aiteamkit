# State signals

What on disk says which skill comes next, in the order to check it. Referenced from
`skills/<name>/SKILL.md` as `shared/state-signals.md`, which is `../../shared/state-signals.md`
relative to a skill file.

Cited by `help`, which loads it in step 4 of its workflow, and by `orchestrate`, once per piece of
work. The rows are read against one piece of work: its ticket, its branch, and the tree that holds
its artifacts. Each citer says which that is: for `help` the current branch, for `orchestrate` the
piece's own worktree or branch.

This file holds the one list both citers read. What each skill does is read from the skills
themselves, so a skill added to the kit needs a row here only when something on disk says it is the
next one to run. A skill that answers an event a person reports, a defect, a joiner, an outage, has
no row: nothing on disk announces the event, and the question routes to it through the description.

## Which artifacts gate

Only some artifacts hold up the next skill while they wait for approval. An artifact **gates** when
it sits in the Reference or Record group of `shared/artifact-paths.md` and is not one of four kinds:

- The evidence for one change, the fix report and the verification record among them, which
  A project that spans several repositories in `shared/artifact-paths-details.md` sends into the pull request carrying that change. Its approval is the
  review of that pull request, so waiting on it before opening the pull request waits forever.
- A plan. `atk:plan` leaves a plan at `DRAFT` and lets the work start; the Tech Lead gates one only
  by moving it to `IN REVIEW`.
- A test run record. Its defects need logging and fixing while the QA lead reviews it, so a run
  record at `IN REVIEW` does not hold back `atk:qa --bug`, `atk:fix`, or a retest.
- A proposal record of `atk:orchestrate`. A `DRAFT` one holds back that run's own jobs and nothing
  else: the work it carries is read from that work's artifacts, and row 5 already sends a person
  back to the run that waits on it.

Nothing in the Derived group gates. A catchup brief or a review report may sit at `DRAFT` for good,
and that is not approval anybody owes.

"Approved" means `status: APPROVED` in the front matter, and nothing else. A file that exists is not
a file that was accepted, and building on a proposal means the first review comment is about the
proposal. Each artifact is looked for at the path `shared/artifact-paths.md` gives it, resolved
against this project's docs root.

## The signals

Check the rows top to bottom and stop at the first one that holds. The order is what blocks most:
work already written but not carried comes before new work, because new work started on top of it
is how a branch collects three unrelated changes.

"The work in hand" is the ticket the branch being read names, in its name or its commits. On a
branch that names none, it is the gating artifact updated most recently. Where a row says the
current branch or the working tree, it means the branch and the tree being read: for `help` the
current ones, for `orchestrate` the piece's own, per its step 1. `orchestrate` reads row 6 for
uncommitted work alone: between its jobs a piece's branch is ahead with no pull request by design,
since each push waits for a person.

| # | Holds when | Run | Rather than |
|---|------------|-----|-------------|
| 1 | The Docs section of `.atk/profile.md` says `Contract: first`, the design for the work in hand is `IN REVIEW` or `APPROVED`, and a reference document it names, of a kind `--from` writes, does not exist yet or has not been rewritten from it. A named document has not been rewritten when none of its items cites the design, or its ticket where the design cannot be reached, and no commit has touched it since the design's first commit, compared by commit date where the two sit in different repositories; a design not yet committed leaves every named document not rewritten, and an untracked document counts as having no commit. A document built since cites code and was committed after the design, so it never holds the row. One a person declined to rewrite holds it until it is rewritten or the design is superseded, and the line names it as possibly declined, with its approver. A document that exists, that the design does not name, and that the design makes untrue gives no signal here: nothing on disk says so until the search of a `--from` run finds it | `atk:spec <subject> --from <design path>`, once per named document that does not exist yet or has not been rewritten; a run also writes, on the person's yes, the documents its search finds the design makes untrue, per `skills/spec/references/affected-documents.md` | Waiting on the design alone, or `atk:plan`: the contract is reviewed beside the design under `Contract: first`, per `shared/spec-docs.md`, and a plan built before it exists has nothing agreed to build against |
| 2 | The cases file for the work in hand is `IN REVIEW`, and no report named `docs/derived/reviews/qa-cases-<slug>-` plus exactly `YYMMDD-HHMM` or `YYMMDD` and `.md`, for that exact slug, whose title line names this cases file and whose reviewer is not the file's owner, is newer than its last commit | `atk:qa --review <cases path>`, by the BrSE/BA or the QA lead, never the file's owner | Waiting on the approver alone: the second person's read is owed before approval, and row 3 would only name the file |
| 3 | A gating artifact for the work in hand is `DRAFT` or `IN REVIEW` | No skill, except a design at `DRAFT`, which is its author's to finish rather than its approver's to read: `atk:design-doc <design path>`, by the author its `owner` names. Otherwise name the artifact and its approver under `Waiting on people` | The next skill, which would build on something nobody accepted |
| 4 | The current branch changes an API, a table, a feature's behaviour, or a component of a screen that has a screen spec, and the reference document for it is not in the diff | `atk:spec --sync` | `atk:git`, which would carry the change without the document it owes, per `shared/spec-docs.md` |
| 5 | A progress log of a skill that `shared/progress-log.md` names, under `docs/derived/<skill>/`, has a last line that is neither an artifact path nor `no artifact:`, per What it holds in that file | The same skill on the subject of its first line, or in the resume form its `## Invocation` names, which offers to resume it. Name the time of its last entry: the log may belong to a session still running | `atk:git`, which would carry a run of that skill that stopped halfway |
| 6 | The working tree has uncommitted changes, or the branch is ahead of its base with no pull request open | `atk:git` | `atk:review`, which reads a pull request that does not exist yet |
| 7 | A pull request is open for the branch, with no review on it and no review report for it | `atk:review <pr>` | `atk:qa`, which tests code a reviewer may still send back |
| 8 | The newest review report for the open pull request has `BLOCKING` findings and no commit on the branch is newer than the report | `atk:fix <pr-url or report path> --findings`, which walks the findings with their author and records each answer where the next review reads it | A second `atk:review`, which would report the same findings |
| 9 | A plan's index is not `SUPERSEDED` and its phases table has a phase not at `done` | `atk:implement <plan path>` | `atk:plan`, which would plan it again |
| 10 | A design is approved and no breakdown or plan names its ticket | `atk:breakdown` where several people share the work, `atk:plan` where one person does. Name both: who does the work is the Tech Lead's or the PM's call, not something the disk says | `atk:implement`, which has no steps to follow |
| 11 | A requirement is approved, its change touches a schema, a public contract, a shared module, or two services, and no design names its ticket | `atk:design-doc` | `atk:plan`, which would stop and hand over to it |
| 12 | A requirement is approved and no estimate covers its ticket, where the team estimates | `atk:estimate` | `atk:breakdown`, which splits work nobody has sized |
| 13 | A requirement is approved with acceptance criteria and no feature test plan or cases under `docs/qa/` trace to it | `atk:qa --master`, by the QA lead, where the project has no master test plan, neither `docs/qa/master-test-plan.md` nor one kept elsewhere that the `Master test plan:` line of an approved `.atk/overrides/qa.md` names, then `atk:qa`; otherwise `atk:qa`. The master plan is the project's, so `atk:orchestrate` proposes `--master` once per run, not once per piece, and has the other pieces at this row read it before their own `atk:qa` job | `atk:verify`, which shows the change runs and leaves QA nothing traced to test it against; and, with no master test plan, `atk:qa` alone, whose feature plan asks the PM and the Tech Lead what the master plan asks them once for every feature |
| 14 | A reference document's `updated` date is older than the last merged commit touching the subject it describes, a screen spec under `docs/screens/` included; the subject of `conventions.md` in the `api` directory is the code that defines the error codes, and of `index.md` in the `db` directory the schema definition; a template, per Files that are not a subject in `shared/artifact-paths-details.md`, is never one | `atk:spec --check`, then `atk:spec <subject>` for each subject that drifted. For a screen spec whose design is not retired, say that the check also compares its `design_fingerprint` with the design: no file on disk records whether the design moved, so only the check can tell | `atk:spec --sync`, which folds the current branch rather than work already merged |
| 15 | A cases file's Sources table records a `Read as` that no longer matches its source, the content hashed with line endings turned into LF, for a file source, leaving out a source a still-open question in that file rests on, since `--update` keeps its old `Read as` on purpose until the question is answered. A design source cannot be told from disk: no file records whether the design moved, so say that `atk:qa --update` compares it | `atk:qa --update <cases path>` | `atk:qa --cases`, which would write the file again and lose its IDs |
| 16 | A run record under `docs/records/test-runs/` has a defect whose `Ticket` is `none`, where the team uses a tracker; `not raised` and `private` mean somebody decided, and do not count | `atk:qa --bug <run path>` | `atk:fix`, which would start from a defect nobody has logged or assigned |
| 17 | A fix record, in `docs/records/fixes/` of the project or of any member repository per the Repositories table, names a defect of a run record, by its issue or by `<run-path>#D<n>`, and no run record under `docs/records/test-runs/` committed after the newest such fix record, of any scope, on the same client as the defect's record, read from the suffix of each record's `Environment` with none meaning the browser, passed that defect's case | `atk:qa --retest <issue>`, or `<run-path>#D<n>` where the defect has no issue | `atk:release`, which would ship a fix QA has not confirmed |
| 18 | Commits exist since the newest version tag and no release record covers them, where the team cuts versions | `atk:release` | `atk:git`, which carries a change but writes no rollback path |
| 19 | No conventions are recorded, resolved per `shared/review-checklist.md` | `atk:convention` | `atk:review`, which falls back to the baseline items alone |
| 20 | An override file has any `status` other than `APPROVED`, no front matter, or an approver that is a bare `TBD` | `atk:tailor --audit` | Running the skill as if the override applied: until the named approver approves it, the skill runs as shipped and the team may not notice |
| 21 | A threat model under `docs/security/` has an `updated` date older than the last merged commit touching a path in its `Covers` list, or has no `Covers` list at all | `atk:security --threat-model <feature>` for each model that drifted | `atk:spec --check`, which compares reference documents with the code but never reads a threat model |
| 22 | None of the above | Ask what the asker is about to do, and route the answer as a question | Guessing a phase |

Rows 12 and 18 hold only where the team works that way, which the estimate records already on disk
or the version tags say. A team that never estimates is not behind on estimating.

Rows 16 and 17 sit above row 18 in the order the work goes: a defect is logged, then its fix is
retested, then the release is cut. A release cut first ships a defect nobody logged, or a fix QA has
not confirmed.

Row 5 sits above row 6 because a run that stopped halfway leaves the tree dirty, and row 6 alone
would commit what it left.

Row 2 sits above row 3 because a cases file waiting for approval is waiting on a second person's read
first, and `atk:qa --review` is that read; row 3 alone would name the approver and skip it.

## After a row matches

Where the row's `Run` names a skill in the Required group of `shared/project-profile.md`, and
`.atk/profile.md` is missing, or lacks the section that skill needs, or holds it as `TBD`, answer
`atk:init` instead and say which skill it unblocks. `atk:init --audit` is not the answer here: it
changes nothing, and the skill would stop again.

## Waiting on people

Collected in state mode whatever row matched: every gating artifact whose `status` is `DRAFT` or
`IN REVIEW`, every plan at `IN REVIEW`, every test run record at `IN REVIEW`, and every
`atk:orchestrate` proposal record at `DRAFT`, with its path, its status, and its `approver`; a
design at `DRAFT` with its `owner` instead, since it waits on its author.

At most ten lines, newest `updated` first. A list longer than that is a finding in itself: say how
many more there are rather than printing them.
