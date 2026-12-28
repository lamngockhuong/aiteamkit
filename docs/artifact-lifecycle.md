# Artifact Lifecycle

Every skill in this kit that writes a file writes Markdown into your repository, with one exception
named below; `atk:help` writes nothing but its run trace, because it answers in the session. A team adopting `atk`
asks two questions in its first week: do we commit all of this, and may we delete any of it later. This
document answers both and says what each answer costs, so the team decides rather than guesses.

Where each artifact is written is in [plugins/atk/shared/artifact-paths.md](../plugins/atk/shared/artifact-paths.md), and
that file is the authority whenever the two disagree. This one is about what happens to a file after
the work that produced it is merged.

## Three questions place any artifact

The deciding question is not what a document is about. It is whether the document is the only copy
of something, and whether it claims to describe the present.

```mermaid
flowchart TB
    Q1{"Does the original live<br/>somewhere else, or does<br/>re-running the skill<br/>reproduce it?"}
    Q2{"Does the name carry a ticket,<br/>a date, a sprint, or a version?"}
    D["Derived<br/><small>docs/derived/</small>"]
    R["Record<br/><small>docs/records/</small>"]
    F["Reference<br/><small>top level of docs/</small>"]

    Q1 -->|Yes| D
    Q1 -->|No| Q2
    Q2 -->|Yes, it describes a moment| R
    Q2 -->|No, it describes the system| F
```

## The three groups

| Group | What is in it | Commit | Change it later | Delete it later |
|-------|---------------|--------|-----------------|-----------------|
| Reference | `docs/api/`, `docs/database/`, `docs/features/`, `docs/screens/`, `docs/qa/`, `docs/security/`, `docs/standards/` and `docs/conventions.md`, the onboarding documents, `docs/runbooks/`, `.atk/profile.md`, `.atk/overrides/` | Yes, except under the `workspace` shape, where the project root belongs to no repository and nothing tracks them | Always, in place | No. It is the only statement of what the system does today, or, under `Contract: first`, is agreed to do |
| Record | everything under `docs/records/`, plus `docs/adr/` | Yes | No. Supersede it instead. A design and its ADR are edited in place until `APPROVED`, a requirement too when `atk:intake --decide` records an answer, and an `APPROVED` plan until a phase starts. A test run record takes its `status`, its `Ticket` cells, and a recorded redaction, and nothing else | Only as a decision somebody owns, never as a blanket rule |
| Derived | everything under `docs/derived/` | Optional, apart from the progress log, the run trace, the document-mode page of `atk:catchup` in `docs/derived/catchup/documents/`, the comparables snapshot of `atk:estimate` in `docs/derived/estimate/`, the delivery report of `atk:security` in `docs/derived/security/delivery/`, and a run's media in `docs/derived/<skill>/<run-id>/media/`, which are never staged | Run the skill again | Yes, freely, apart from an unfinished progress log, which costs the ruled-out work, and the comparables snapshot, which costs the next estimate one full read of the tracker and, while the tracker is down, its fallback; the delivery report is deleted before a handover by copy or archive |

## The three files that are not in any group

`atk:convention` can draft `CONTRIBUTING.md`, a pull request template, and `CODEOWNERS`, and only
when you pick them. These are not artifacts of the kit and no group above classifies them. They are
your project's own collaboration files, the way your linter config is: your code host reads them,
people who never installed `atk` are bound by them, and one of them is not Markdown.

What that means in practice is short. **Commit them**, always. Change them whenever the team decides
to, in place, by hand or through another run of the skill that drafted them. Deleting one costs
whatever the host stops doing for you: no template means reviewers see a diff and nothing else, and
no `CODEOWNERS` means reviews stop routing themselves.

## A record that names an open vulnerability

A security record written by `atk:security` is a record like any other, never edited once committed,
with one difference: until its findings are fixed, it tells whoever reads it where the system is
weak. Commit it where the people allowed to know can read it and nobody else can. In a repository the
client or the public can read, that may mean a private repository or the team's private tracker
instead, and the skill asks its approver before the commit rather than after. Once every finding in
it is fixed or accepted, it is an ordinary record again.

## What deleting each one costs

**Reference.** You lose the answer to "what does this endpoint do today", and the team goes back to
reading the implementation to find out. That is the cost the reference document exists to remove.
Nothing else in the repository makes the same claim, which is also why a stale line in one of these
is wrong rather than merely old.

**Record.** You lose the answer to "why is it built like this". Code does not carry that, and a
reference document has no room for the option that lost. The question comes back in concrete forms:
a newcomer proposes the approach a design already rejected for a reason nobody can now name; a
client asks what shipped in version 1.4.2; an auditor asks for the postmortem and the follow-up
actions; the person who handed over left six months ago and their handover file was the only thing
that survived them; a branch nobody remembers opening came from a client request, and only the
orchestration proposal that ran it says which.

**Derived.** Nothing, apart from the progress log, the run traces, the comparables snapshot, the delivery report and a run's media below. The implementation record and the shipping
record are copies of what lives on the pull request, a feedback record is a copy of what was filed
on the kit repository, a catchup brief is rebuilt by running `atk:catchup` again, a review report by
running `atk:review` again, or `atk:plan --review` where what was reviewed was a plan, or
`atk:qa --review` where it was a cases file, or `atk:intake --review` where it was a requirement, a setup-defect report by running `atk:onboard` again
against the repository as it stands then, and the triage report and the run log of `atk:run-cases`
are what the run record they stand behind already cites and summarises. That holds only where a
record followed them: after a dry run, on a harness with no automation for the run's client, browser
or device, or after a run that
wrote no record, the triage report is the only copy of the agreed scope and the run log the only
list of what the run may have left on the environment, so keep both until a person has acted on
them. Screenshots in its `evidence/` directory wait there for the person who started the run to
confirm them, are the only copy until then, and are never committed while they wait. Any of those
review runs, made without a `--comment`, posts nothing to the pull request, so until it is rebuilt
its report is the only written copy: a reason to keep the directory, not a reason to fear deleting
it. The progress log that `atk:fix`, `atk:verify`, `atk:implement` and `atk:orchestrate` write as
they go is the ninth kind, with the job result files `atk:orchestrate` keeps under the same path in each job's worktree and copies beside its own: deleting
one costs the ruled-out work, which the next run does again from zero, and for `atk:orchestrate` the
record of which job of which piece had reached where. The run trace
every skill leaves under `docs/derived/traces/<skill>/`, unless the profile says `Run trace: off`,
is the tenth: never staged, trimmed to twenty per skill only when `atk:tailor --feedback --runs`
offers it and a person says yes, and read only to improve a skill, so deleting
one costs that evidence and nothing downstream. The page `atk:catchup` writes in document mode, under
`docs/derived/catchup/documents/`, is the eleventh: a temporary page held out of git by an ignore
file in its own directory, never offered to be committed, and read by no later run, since
`atk:fix --findings` walks only the page its own `atk:catchup` call returns in the same session, so
deleting one costs only running the skill again. The comparables snapshot `atk:estimate` keeps under
`docs/derived/estimate/`, one file per tracker and project, is the twelfth: held out of git by an
ignore file in its own directory, never staged, and read by the next run of `atk:estimate`, which
refreshes it from what changed and falls back to it when the tracker is down, so deleting one costs
that run one full read of the tracker, and during an outage the fallback. The report
`atk:security --delivery` writes under `docs/derived/security/delivery/`, with the history scan's
detail file beside it, is the thirteenth: held out of git by an ignore file in its own directory,
confirmed with `git check-ignore -q` before it is written, and read by no later run, so deleting
one costs asking the owner's answers again; it is deleted before a repository is handed over by
copying or archiving its working directory, which would carry it. The media directory a run keeps
under `docs/derived/<skill>/<run-id>/media/`, recordings, raw output and the scripts that produced
them, is the fourteenth: held out of git by an ignore file in its own directory, confirmed with
`git check-ignore -q` before each file is written, and read by no later run, so deleting one costs
the recordings and the scripts QA would run again, while the lines the report needed were copied
into it when the run ended; like the delivery report, it is deleted before a repository is handed
over by copy or archive, since its raw output and recordings were never masked. Twelve skills read one of
the fourteen kinds: the progress log, the run log of `atk:run-cases`, the review report, the run trace,
and the comparables snapshot. The four that write a progress log each read their own newest unfinished log before starting, and
offer to resume it, asking first when its branch or start commit no longer matches. `atk:run-cases`
reads the run log of an earlier run of the same cases file, to offer the cases that run deferred and
to name data it created with no record after it; where that run wrote a record, the record lists the
same, so the person names them with `--only` instead. The other five read the review report: a
second `atk:review` over the same target reads the newest one for that target, to carry its finding
identifiers forward, together with the newest summary an earlier `--comment` run posted on the same
pull request, and numbers from 1 and says so when there is neither; `atk:plan --review` reads the
newest one for the same plan, for the same identifiers and to tell a result the author has already
declined from one a week of commits has just created; `atk:qa --review` reads the newest one for the
same cases file, for the same identifiers, as `atk:intake --review` does for the same requirement; and `atk:convention` reads its `Convention gaps` section,
which is how a rule the review wanted reaches the file that records it. `atk:fix`, one of the
first four, also reads a review report it is given under `--findings`, to walk its findings with
their author. And
`atk:tailor --feedback --runs` reads the run traces of one skill, to count what repeats across its
runs; it deletes none of them while it reads, and only afterwards offers to remove the oldest
beyond twenty. Deleting that report costs
the next review a set of identifiers, unless a `--comment` run posted them on the pull request, the
gaps it would have carried across, and the walk of `atk:fix --findings` on a review never posted,
not a step in the chain.

## Git history is not a fallback

Deleting a file from the working tree and relying on `git log` to recover it sounds safe and is not.
Finding it again requires knowing that such a file once existed and guessing what it was called.
Somebody who joined last month searches the tree, finds nothing, and concludes that nobody ever
considered the question.

ADRs fail this way most visibly. Their numbers are never reused, so a gap in the sequence is a
decision that vanished without leaving a note saying what it had decided.

## The one directory you may leave untracked

`docs/derived/` is the only part of the tree the kit says a project may keep out of git. One line in
`.gitignore` and the copies stop accumulating. Nothing in the skill chain breaks, because every
original is still on the pull request or a single command away. A project that commits it still
leaves the progress logs, the run traces, the document-mode pages of `atk:catchup`, the
comparables snapshots of `atk:estimate`, the delivery reports of `atk:security` and a run's media
directory out, since each is one person's working state, one run's account, a temporary explanation,
one working tree's copy of the tracker, which a teammate would otherwise read as current, a list of
what would leak to a client, or output nobody masked, and all six are held out of git whatever the
project does.

Do not extend the same line to `docs/records/`, for two reasons that have nothing to do with disk
space:

- **An uncommitted artifact cannot be approved.** Every artifact carries a `status` and an approver
  who is not its author. A requirement document sitting at `IN REVIEW` on one laptop is not in
  review; nobody else can see it.
- **Skills read records while the work is in flight.** `atk:qa` traces test cases back to the
  acceptance criteria in the requirement document, `atk:breakdown` reads the design, and
  `atk:review` checks the change against both. A rule that hides the directory cannot tell this
  sprint's documents from the ones three years old.

## Retiring a record without deleting it

A record that has been replaced keeps its content and takes `status: SUPERSEDED`, with a link to
what replaced it and a link back. The content stays true about the moment it describes; only its
claim to be current is withdrawn. Two files that both read as current is the failure this prevents,
and it costs two links.

Use this whenever a second design covers ground the first one covered, or a requirement is rewritten
after the scope was renegotiated, or when `atk:intake --decide` brings an answer about an observed scenario
to a requirement already `APPROVED`. Superseding is the answer to "this file is out of date", and it is a better
answer than deletion because it survives the question "was this ever considered".

## Three policies a team can adopt

| Policy | What it is for | What it gives up |
|--------|----------------|------------------|
| Commit everything | The default. Teams with clients, audits, turnover, or anyone who will read the repository without having been in the conversation | Nothing, at the price of a larger docs tree |
| Commit everything except `docs/derived/` | Teams whose review and implementation history already lives on the pull request and who do not want a second copy in the repository | The local copies. Reading them means opening the pull request |
| Prune records case by case | A repository old enough that some records are genuinely dead, for example a design for a module that no longer exists | Requires a person to decide per file. It is not a scheduled job |

The third one is a decision, not a policy that can be automated. A rule that deletes every record
older than a year cannot tell a dead design from the postmortem that explains why an alarm exists.
If a directory has grown uncomfortable, sort it into years before sorting it into a bin.

## What this does not change

A project that already keeps these documents somewhere else keeps them there. The layout above is
the kit's default for an empty tree, not a migration to perform on a project that has been writing
to `docs/design/` for a year. Splitting one directory in half is worse than either shape, and
`atk` reads the project's own layout first.
