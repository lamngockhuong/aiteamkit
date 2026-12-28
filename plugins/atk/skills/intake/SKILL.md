---
name: intake
description: >
  Turn a raw stakeholder or client request into reviewable requirements: context, user stories,
  acceptance criteria, out-of-scope list, open questions, and the person who must answer each one.
  Use when a request arrives as a chat message, a meeting note, a mail, a one-line ticket, a Figma
  design, or screenshots, videos and manuals of an existing app the client wants rebuilt, and the
  team cannot start work from it yet. Also reviews a written requirement, in a file or a ticket,
  against the client's request and the project before it is approved: what is missing, what differs.
  Triggers on: "intake", "requirement", "user story",
  "acceptance criteria", "clarify this request", "turn this into stories", "requirement from Figma",
  "stories from this design", "rebuild it like this system", "requirements from an existing app",
  "review this requirement", "is this requirement complete", "/atk:intake".
argument-hint: "[request-file|ticket-id|text|requirement-path|pr] [--design <figma-url|image-dir>] [--observe <file|dir>] [--decide] [--review] [--against <file|ticket>] [--comment] [--interview|--no-interview] [--lang <code>] [--out <path>]"
---

# Requirement Intake (`atk:intake`)

Converts an unstructured request into a requirement artifact that a Dev can estimate, a QA can
test, and a stakeholder can approve. The output records what was asked, what was assumed, and what
is still unanswered, with a name against every open question.

## Scope

Handles: reading the raw request, including a Figma design or the images exported from it,
and images, videos and documents of another system, read as scenarios a person keeps, changes or
drops; scanning the codebase for what already exists; splitting the request into user stories;
writing testable acceptance criteria; listing non-goals; collecting open questions with an owner
each; and, under `--review`, reading a requirement already written, by this skill or by hand, against
the request and the project.

Does NOT handle: estimating effort (`atk:estimate`), technical design (`atk:design-doc`), task
assignment (`atk:breakdown`), writing a screen's component table (`atk:spec --kind screen`), or
deciding priority and scope. Those belong to the PM and the
stakeholder; this skill records their decision, it does not make it.
Nor explaining a document a person was handed so they can understand it, a vendor's report or a
client's specification read rather than turned into requirements, which is `atk:catchup`.
Nor reviewing a `feature` or `screen` document, which `atk:spec --check` compares with the code or the
design.
Nor opening a running system: given a URL of one, it says so and asks for material of it.

## Roles

PM and BrSE/BA lead. Tech Lead reviews feasibility. QA reviews whether each acceptance criterion is
testable. Under `--review` the reviewer is another BrSE/BA, the Tech Lead or QA; an owner reviewing
their own requirement is a self-review, and the report says so. See `shared/team-roles.md`.

## Invocation

```bash
/atk:intake <request-file>        # Read a meeting note, mail export, or spec fragment
/atk:intake "<pasted request>"    # Read the request straight from the prompt
/atk:intake <ticket-id>           # Pull the request from the detected tracker
/atk:intake --design <figma-url>  # Read a Figma frame or section as the request, alone or beside any of the above
/atk:intake --design <image-dir>  # The same from exported images, where Figma is out of reach
/atk:intake --observe <file|dir>  # Read images, videos or a manual of another system; repeat it for several
/atk:intake <requirement-path> --decide  # Record later answers about the observed scenarios
/atk:intake --review <requirement-path>  # Review a written requirement against the request it quotes
/atk:intake --review <ticket>     # The same for a requirement written in a ticket, or carried by a PR
/atk:intake --review <requirement-path> --against <source>  # Against the request in a file or a ticket
/atk:intake --review <pr|ticket> --comment  # Then offer the findings as a comment
/atk:intake --no-interview        # Draft from the request alone, mark every gap OPEN
/atk:intake --lang ja             # Write the artifact in Japanese
/atk:intake --out <path>          # Override the default output path
```

`--against` and `--comment` mean something only under `--review`; without it, say so and ignore them.

## Workflow

```
[1. Read request] -> [2. Scan repo] -> [3. Interview gaps] -> [4. Draft stories] -> [5. Review gate]
```

Before step 1, read `.atk/overrides/intake.md` when it exists, per rule 7 of `shared/team-roles.md`.
Then, before anything else, create this run's trace, `<docs root>/derived/traces/intake/<run-id>.md`:
read the kit's `shared/run-trace.md` and do what it says before the file, at each step, and at the close.

Under `--decide`, Recording a later answer in `references/requirement-template.md` takes the place of
steps 1 to 5, on a requirement already written.

Under `--review`, `references/review-mode.md` replaces steps 1 to 5: it reads the requirement against
the request, the reference documents and the code, and writes findings in a report. It edits no
requirement and moves no `status`.

### 1. Read the request

Quote the request verbatim into the artifact before interpreting it. Interpretation drifts; the
quote does not.

A design given with `--design` is read per `shared/design-sources.md`, which applies the connection
states of `shared/host-capabilities.md` to Figma and holds the fallback to exported images. A picture cannot be quoted the way text
can, so in place of the quote the artifact records what was read: the source, in the form What a read records in
`shared/design-sources.md` gives it, each frame with its
`screen_id`, node ID and fingerprint, and the date. The line saying that Ready for dev could not be
checked goes with it, in the artifact and in the session. Where the design cannot be read and the
request also came as text or a ticket, the run carries on from those and records which state of the
connection kept the design out; under `--no-interview` any question the reading raises is marked
`OPEN` rather than asked.

Material of another system given with `--observe` is read per `references/observe-app.md`, opened whole
before the first item is, since it says what to ask before anything is read. The same file says what to
do with a URL of a running system, with the flag or without it. The material says what exists somewhere
else, never what to build: it gives scenarios in section 2 of the template, not stories, and is no source
of the request for the next paragraph. Where the invocation holds nothing but the material, ask what is
wanted from that system, and quote the answer as the request.

Where the request has two sources or more, several messages, a ticket beside a mail, text beside a
design, compare them, and list every point where they say different things, one entry per point, in
the Sources that disagree block of `references/requirement-template.md`, each side quoted with its
source. Never pick a side, whichever source is newer or looks more official. Three things are not a
disagreement: a correction, a later message that says it changes an earlier one and comes from the
same person or from whoever owns that decision, where the later value stands; sample content on a
design, per What the design does not show in `shared/design-sources.md`; and a request that differs
from what the code does today, which belongs in section 2 of the template.

### 2. Scan the repository

Find what already exists: matching features, similar endpoints, existing entities, prior
requirement docs, and the screen and feature specs under `docs/screens/` and `docs/features/`, which
say what an existing screen already shows and does. A request is often a change to something, not a new thing. Cite file paths.

### 3. Interview the gaps

Ask only what neither the request nor the repository answers, and each disagreement step 1 listed,
one question at a time, with two to four concrete options and a recommendation. Stop at the first
material answer per topic. Skip this step under `--no-interview` and mark each of these `OPEN` with a
suggested owner.

For a disagreement, the options are what each source says. The answer goes into its line of the
Sources that disagree block, with who chose and when; one nobody in the session can settle becomes a
question in section 6.

For the scenarios of `--observe`, ask what `references/observe-app.md` gives under Asking what to do with
a scenario, one behaviour at a time.

### 4. Draft stories and criteria

One story per user-visible outcome. From a design, each behaviour the user can see on it is a
candidate story: a control that does something, a transition, a message. What the design does not
show, a limit, a rule, what happens on failure, is never read into it: it is proposed or asked, per
What the design does not show in `shared/design-sources.md`. While a disagreement from step 1 is not
settled, no criterion and no assumption takes one side of it: what it holds up goes in the `Blocks`
column of its question. A scenario gives a criterion only once its Decision is `Keep` or `Change`, and a
line under Out of scope once it is `Drop`, per section 2 of the template.

Acceptance criteria are `Given / When / Then` and each one must
be checkable by a person who did not write it. Vague criteria such as "works correctly" or "is fast"
are rejected: replace them with a number, a state, or a visible result, or move them to open
questions.

Write the artifact in the shape `references/requirement-template.md` fixes: the story sentence, the
`AC N.M` IDs that later skills cite, and the columns of the open-questions table.

### 5. Review gate

Set `status: IN REVIEW` and name the approver. Do not mark anything `APPROVED` on the team's behalf.

## Output

Written to `docs/records/requirements/<YYMMDD-HHMM>-<ticket>-<slug>.md` per `shared/artifact-paths.md`.
With no ticket, `<ticket>-` is left out, never written as `none`; the slug is six words at most.
From a design, the screen's component table is the next artifact, and `atk:spec --kind screen`
writes it. Sections:
front matter, original request, context and current behavior, user stories with acceptance criteria,
out of scope, assumptions, open questions with owners, and impacted areas with file paths. The
headings, their order, and the shape of each section are in `references/requirement-template.md`.

Putting it where the team can see it is `atk:git`, which follows the artifact section of
`shared/finalize-steps.md`: the branch, the commit, and the judgement about whether this one belongs
in a pull request for its approver to read. Whether it is committed at all is the persistence group
it falls into, per `shared/artifact-paths.md`. Every commit of this run goes through `atk:git`, in a
later turn too; where that skill is missing, the `staged` scan of `shared/secret-scan.md` runs
before the commit.

Under `--review` no requirement is written: the one file is a derived report, at
`docs/derived/reviews/requirement-<slug>-<YYMMDD-HHMM>.md`.

## Ticket

Follow `shared/ticket-adapters.md`. Offer to open one epic plus one issue per story. Show the list
first; create nothing without a yes. Under `--review` none of that is offered: `--comment` alone offers
the findings as a comment, shown first and posted on a yes, per `references/review-mode.md`.

## Definition of done

- [ ] Every story has at least one testable acceptance criterion.
- [ ] Every assumption is labelled as an assumption, not stated as a fact.
- [ ] Every open question names the person who must answer it.
- [ ] Every point where two sources of the request disagree quotes both sides with their sources, and
      was settled by a named person or is an open question; no criterion or assumption takes one side
      of an unsettled one.
- [ ] The out-of-scope list is non-empty, or its emptiness is explained.
- [ ] Nothing is marked `APPROVED` without the approver actually saying so.
- [ ] A design given as the request is recorded by source, frames, node IDs, fingerprint, and date,
      with the Ready for dev line, and nothing it does not show is stated as a criterion unless it is
      marked `Proposed:` with its source.
- [ ] Under `--observe`, no item was opened before its question on real people's data was answered; every
      scenario has an evidence label and its source; no criterion rests on a `Pending` or `Drop`
      scenario; and no personal data, credential or record number is in the artifact.
- [ ] Under `--decide`, every fact and decision recorded carries the name of the person who gave it, its
      row, criterion and question moved together, and an `APPROVED` requirement was superseded, not
      edited.
- [ ] Under `--review`, the definition of done in `references/review-mode.md` holds, in place of the
      lines above.
