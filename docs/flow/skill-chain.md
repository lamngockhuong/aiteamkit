# Skill Chain

What each skill reads, what it leaves behind, and which skill picks that up next. The phases and the
approval gates between them are in [project-flow.md](./project-flow.md), and how one skill runs and
calls another is in [skill-lifecycle.md](./skill-lifecycle.md); this document is about the
artifacts.

Exact output paths are not repeated here. They live in one place, `plugins/atk/shared/artifact-paths.md`, and
that file is the authority when the two disagree.

## The chain

Nodes are artifacts. Edge labels are the skill that turns one into the next.

```mermaid
flowchart TD
    A0["Raw request<br/><small>chat, mail, ticket</small>"]
    A1["Requirements<br/><small>stories, criteria, open questions</small>"]
    A2["Estimate<br/><small>points and hours, with basis</small>"]
    A3["Design + ADR"]
    A3b["Reference documents<br/><small>API, schema, feature, screen</small>"]
    A4["Task list<br/><small>owners, lanes, dependencies</small>"]
    A5["Plan<br/><small>phases and steps</small>"]
    A6["Code + implementation record"]
    A6b["Pull request<br/><small>the record as its body</small>"]
    A7["Review findings"]
    A8["Test plan and cases"]
    A8b["Run record<br/><small>observed results, defects</small>"]
    A9["Verification report"]
    A9b["Security record<br/><small>findings, checklist, residual risk</small>"]
    A10["Release notes + checklist"]
    A11["Postmortem + runbook"]
    A12["Retro + status report"]

    A0 -->|intake| A1
    A1 -->|estimate| A2
    A1 -->|design-doc| A3
    A2 -->|breakdown| A4
    A3 -->|breakdown| A4
    A3b -->|design-doc| A3
    A4 -->|plan| A5
    A5 -->|implement| A6
    A6 -->|git| A6b
    A6b -->|review| A7
    A7 -->|implement| A6
    A6 -->|spec --sync| A3b
    A3 -.->|spec --from, Contract: first| A3b
    A3b -->|qa| A8
    A6 -->|qa| A8
    A6 -->|verify| A9
    A6 -->|security| A9b
    A3b -->|security| A9b
    A9b -->|release| A10
    A8 -->|release| A10
    A8 -->|run-cases| A8b
    A8b -->|release| A10
    A10 -->|incident| A11
    A10 -->|retro| A12
```

Four skills sit beside the chain rather than in it, because they read the whole of it instead of
one link: `help` reads the state of every link to say which one comes next, `catchup` summarises any of these for a newcomer, `onboard` walks a new member through the
repository, and `handover` records the true state of everything still in flight.

`orchestrate` sits beside it for a different reason: it does not read one link, it runs them. For
several pieces of work at once it reads where each stands, as `help` does, and runs the skills of
the chain as jobs, each in the piece's own worktree, so the chain below is unchanged and every
artifact in it still waits for its own approver.

Three more feed the chain without being produced by it: `init` writes the profile every
code-touching skill reads, `convention` writes the rules `implement` follows and `review` enforces,
and `tailor` writes the override file each skill reads before its first step.

`spec` is the one node the chain returns to rather than passes through. Its documents are an input to
the next design and the next test plan, and an output of every change that alters a contract, which
is why the arrow into them comes from the code rather than from the design that proposed it. A
project whose profile says `Contract: first` adds a second arrow, from the design into `spec`: the
contract is written from the design while it is in review, so frontend, backend and QA build against
it before the code exists, and the arrow from the code then moves each item onto the code as it
lands, per `plugins/atk/shared/spec-docs.md`.

## What each skill consumes

| Skill | Reads | Produces | Next skill that uses it |
|-------|-------|----------|-------------------------|
| `help` | The kit's own skills, and the project's profile, artifact front matter, plans, and branch | An answer in the session, no file | The skill it names, run by the asker |
| `orchestrate` | Requests, tickets, an epic, or a requirement, design, breakdown or plan path; per piece, the same state `help` reads, in the piece's own worktree | A proposal record per approval; then each job's artifact or code, committed by the coordinator, and an `atk:review` report per code job; under `--unattended`, a decision queue in the run state, one entry per gate met, for its person to accept or reject | The person, who pushes; `verify`, asked about one branch at a time |
| `init` | The repository | Project profile | Every skill that runs a command |
| `tailor` | A shipped `SKILL.md`, and what the team says it wants different; under `--feedback --runs`, the run traces of that skill | Project override for that skill | The skill it is named after |
| `intake` | A raw request, or a Figma design, with images, videos or manuals of an existing app under `--observe`; under `--review`, a requirement already written, with the client's request, the reference documents and the code | Requirements with open questions, and under `--observe` the scenarios a person keeps, changes or drops; under `--review`, findings about the requirement | `estimate`, `design-doc`, `qa`; under `--review`, the requirement's author; from a design, `spec --kind screen`, with `design-doc` skipped unless the screen's change touches a schema, a public contract, a shared module, or more than one service |
| `catchup` | An epic or a pull request; in document mode, a local file, pasted text, or a linked document, a kit record or any other; under `--findings`, the newest `atk:review` posted on a pull request | A brief plus an understanding check; in document mode, a temporary page explaining the document, held out of git | The person; and `fix` under `--findings`, which walks the page |
| `estimate` | Requirements or an epic | Points and hours per task, with basis and buffer, and a dated snapshot of the tracker's comparables, held out of git | `breakdown` |
| `design-doc` | Requirements, and the reference documents for the area; given its path, a draft to finish or revise; under `--answer`, a design in review | Design plus ADR, with its open questions; under `Contract: first` the contract in summary, naming the reference documents; under `--answer`, recorded answers | `breakdown`, `plan`, `implement`, and `spec` under `Contract: first` |
| `spec` | The code, and the documents already in `docs/api/`, `docs/database/`, `docs/features/`, `docs/screens/`, or for an empty directory the template the profile names for the kind; under `Contract: first`, the design too; for a screen, its Figma design or the images exported from it | Reference documents kept current, with the API conventions document and the schema index where the kit's template is the shape or the project keeps them, or a drift report; under `--from`, also the documents its search finds the design makes untrue, on the person's yes | `design-doc`, `qa`, `plan`, `implement`, `review` |
| `breakdown` | A design or an epic | Owned tasks, lanes, dependency graph | `plan`, `implement` |
| `convention` | The code and its history, and the convention gaps in the review reports already written | Conventions classified by how they are enforced | `implement`, `review` |
| `plan` | A ticket, design, or description; under `--review`, `--challenge` or `--answer`, a plan already written | Phases and steps, findings about a plan, the objections of a challenge, or recorded answers | `implement`; under `--review`, the plan's author |
| `implement` | A plan, ticket, or description | Code plus the record that becomes the PR body, and a progress log while it runs | `verify`, `review`, `qa` |
| `fix` | A defect report; under `--findings`, a review posted on a pull request or kept as a report, explained by `catchup` | A proven cause and the smallest change, and a progress log while it runs | `verify`, `review` |
| `verify` | The running system, and for an app change the profile's `App` line and an Android device; under `--baseline`, a ref to run the same cases on first; or a deployed non-production environment under `--env`, with one ticket to check or reproduce and, under `--baseline`, an earlier `--env` report | What was proven, and what was not, and a progress log while it runs | The reviewer of the change, on the pull request |
| `review` | A pull request or branch | Findings ranked blocking, should fix, nit, and the convention gaps behind them | `implement`, `fix`, `convention`, and `catchup`, which explains each finding in plain words |
| `qa` | Acceptance criteria, the change, the reference documents for expected values, the screen specs for `GUI` text or the Figma design where a screen has none, and the design for migration, rollback and rollout; under `--master`, the feature plans already written, the non-functional requirements and the profile's Team section | Master test plan, feature test plan, cases, regression matrix; afterwards run records with their defects, the bugs raised from them, and retest records | `fix` from a raised bug; `release` from a run record |
| `run-cases` | An approved cases file, the environments of its test plan or of the master test plan, the code for routes and expected strings, and a deployed DEV or staging environment, or for a device client an Android device with the build installed and the profile's `App` line | A run record of observed results with defects and evidence beside it, plus a triage report and a run log | `qa --bug` and `--retest` from the record; `release` from it once the QA lead approves |
| `security` | The code in scope, the project's global controls, the project's scanners, the design, the threat model, and the reference documents of the area, an authorisation matrix among them; under `--checklist`, the checklist a client or the company supplied; under `--delivery`, the internal domains the repository's owner confirms | A security record with verified findings, an answered checklist and residual risk; under `--threat-model`, the threat model of a feature; under `--delivery`, a `READY` or `NOT READY` report, derived and never committed | `release`, `fix`, `implement`, and the approver who accepts each risk; under `--delivery`, the repository's owner, who answers each open line |
| `git` | A finished change or artifact, and the record the calling skill wrote | Commits, a branch, the pull request that carries the record, and, on a yes, issues for the record's leftovers | `review`, then the approver |
| `release` | The diff since the last version, the lockfile, the CI license policy, the run records, and the defect severity of the feature plan or the master test plan | Notes, checklist, rollback path | `incident`, `retro` |
| `incident` | Logs, metrics, the timeline | Postmortem plus runbook | `retro`, `fix` |
| `retro` | Git, the tracker, the team | Verified actions, evidence, status report | The next cycle |
| `onboard` | The repository and the access list | Setup, code map, first week, and a report of any setup defect found | The new member, and whoever owns a reported defect |
| `handover` | Everything in flight | State, decisions, traps, access transfer | The receiver |

## Where a chain breaks

A link is only as good as the artifact behind it, and four breaks are common enough to name.

**No profile.** Skills that run the project's own commands stop and ask for `atk:init` rather than
guessing a test command. Skills that only read a diff carry on and record that the profile was
absent. `plugins/atk/shared/project-profile.md` says which skill does which.

**An artifact that was never approved.** A design at `DRAFT` is a proposal, and building from it
means the first review comment is about the design. Check the `status` field in the front matter
before consuming an artifact, not the file's existence.

**A reference document nobody carried.** A contract changed and its document did not, so the next
person designing against it designs against something that stopped being true. So is a document
that moved but says something one branch of the code does not do. `atk:review` raises
either as a blocking finding, and `atk:spec --check` finds the ones that got through. The obligation
and the six changes that trigger it are in `plugins/atk/shared/spec-docs.md`.

**A superseded artifact still looking current.** Planning the same work twice makes a second
directory, and nothing marks the first one dead automatically. The rule for retiring it is at the
end of `plugins/atk/shared/artifact-paths.md`.
