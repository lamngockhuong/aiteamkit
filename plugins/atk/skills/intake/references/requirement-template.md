# Requirement template

Loaded by `atk:intake` in step 4, in step 1 when the request has two sources or more, for the
Sources that disagree block, and under `--decide`, for its last section. The reader is the approver first, then whoever estimates, plans, or
tests from the artifact weeks later without having been in the conversation. Every run writes the
same shape, so that a reader who has seen one requirement can find anything in the next, and so that
a plan, an estimate, or a test case can cite a criterion by an ID that is still there next month.

## The file

One file, at `docs/records/requirements/<YYMMDD-HHMM>-<ticket>-<slug>.md` per
`shared/artifact-paths.md`, `<ticket>-` left out when there is no ticket: front matter, a title, at
most one opening note, then seven numbered sections in the order below. A section with nothing in it
is kept and says why it is empty: a missing heading reads as a section the run forgot.

## Front matter

The shared block from `shared/artifact-paths.md`, with the values this skill fills in:

```yaml
---
title: "Requirement: <the outcome asked for, in one line>"
status: IN REVIEW
owner: <the PM or BrSE/BA who ran the intake>
approver: <the person who accepts the requirement, or "TBD (ask <person>)">
created: YYYY-MM-DD
updated: YYYY-MM-DD
ticket: <ticket id or URL, or none>
---
```

`status` is `IN REVIEW` once step 5 has run, and never `APPROVED` on this skill's own: the approver
moves it there, or tells the agent to, per rule 2 of `shared/team-roles.md`.

## Title and opening note

`# Requirement: <same line as the front matter title>`.

The opening note is one short paragraph, and only when a reader would otherwise misread the
artifact: the working language it was written in when that differs from the request, or why the
owner and the approver are the same person. Anything longer belongs in a section.

## `## 1. Original request`

The request verbatim, as a quote block, with where it came from: the ticket, the mail, the meeting,
the chat. Several messages are quoted in order, each as its own block.

When the request is in a language other than the artifact's, add a rendering in the artifact's
language beneath the quote, labelled as a rendering. The quote stays: interpretation drifts, the
quote does not.

A design given with `--design` gets a block of its own beside the quote, since a picture cannot be
quoted. It is a list, read per `shared/design-sources.md`:

```markdown
**Design read**

- Source: <the design_source form in What a read records, `shared/design-sources.md`: the Figma
  URL with every query parameter dropped, or the image directory relative to the project root>
- Read: YYYY-MM-DD
- Frames: `SA02_08_01` (`28256:70675`, `sha256:<16 hex characters>`), `SA02_08_02`
  (`28256:70811`, `sha256:<16 hex characters>`, a state of `SA02_08_01`)
- Ready for dev status could not be checked through the Figma connection. Confirm it with the
  designer.
```

A request that came as text and a design together keeps both: the quote for the text, this block
for the design. Neither replaces the other.

A request with two sources or more then gets a block for the points where they say different things,
which step 1 of `SKILL.md` defines:

```markdown
**Sources that disagree**

- Photos per review: the client's chat message of YYYY-MM-DD says "up to 5 photos"; frame
  `SA02_08_01` (`28256:70675`) shows "Up to 10 photos". Settled: 10, by <person (role)>, YYYY-MM-DD.
- <the point>: <source> says "<its words>"; <source> says "<its words>". Open: question 2 in
  section 6.
```

Both sides stay after the point is settled, so a reader sees what was set aside and by whom. Where
the sources agree, the block says `None found.`

Material given with `--observe`, or a running system given by its URL, gets a block here too, one entry
each, since every scenario in section 2 cites it by its `S` number:

```markdown
**Systems observed**

- S1: material, `order-manual.pdf`, pages 1 to 12, supplied by <person>, read YYYY-MM-DD. Shows: the
  client's current order system, production; <person (role)> answers for it. Real people's data: none,
  said by <person>, YYYY-MM-DD.
- S2: material, `screens/`, 9 images, supplied by <person>, read YYYY-MM-DD. Shows: the same system.
  Real people's data: agreed by <person (role at the client)>, YYYY-MM-DD.
- S3: material, `export.csv`, not read: it shows real people's data and nobody at the client agreed.
```

A client's system is named by its environment, never by an internal host. A path outside the project is
written by its last name alone. A system given by its URL is an entry that says it was not opened; a
third party's public address is written there, once, without its query string.

## `## 2. Context and current behavior`

A list of what exists today that the request changes or builds on, one fact per item, each with
the file path, and `path:line` where a line is the point. A short label may split the list in two,
what works today and what is missing, when the request is about a gap, and one short paragraph may
open the section when the request was a question rather than a change and the reader needs to know
what the answer was. A request is usually a change to something; this section is
where that something is shown.

When the scan found nothing, say where it looked. That is the real answer on greenfield work, and it
reads differently from a scan that never ran.

Under `--observe`, or where a running system was given by its URL alone, the section ends with a subsection of its own, read per `references/observe-app.md`:

```markdown
### Observed behaviour

These describe other systems. None is a requirement until its Decision says so.

#### Behaviour 1: cancelling an order

| ID | Starting state | Action | Visible result | Evidence | Decision |
|----|----------------|--------|----------------|----------|----------|
| SC 1.1 | An order in state "Shipped" | Open the order | No cancel button; a line says a shipped order cannot be cancelled | From material, S1 p. 4 and S2 `shipped.png` | Keep, <person>, YYYY-MM-DD |
| SC 1.2 | An order in state "New" | Open the order | Not known: the two items differ | Results differ: S1 p. 5 shows the cancel button for 24 hours; S2 `new.png` shows it on an order three days old. Question 2 | Pending |
| SC 1.3 | An order in state "New", as a user who only views | Open the order | No cancel button | Inferred: S1 p. 2 says viewers change nothing | Change: show it disabled, <person>, YYYY-MM-DD |
| SC 1.4 | An order that was cancelled | Open its stock page | Not known | Not observed: no item shows that page. Question 3 | Pending |
```

A starting state is a condition someone else can set up again. The first row that fits gives the label:

| Order | Evidence | Means |
|-------|----------|-------|
| 1 | `Results differ` | Two items say different things, and nobody who answers for the system has settled which holds. The cell holds each with its source |
| 2 | `From material` | Read in an image, a video or a document a person supplied, or told by a named person. The cell cites the item and the page, or the name and the date |
| 3 | `Inferred` | Nobody showed or said it. The cell says what it is drawn from |
| 4 | `Not observed` | No result is known. The cell says why |

With one exception: a scenario is only as strong as its weakest part, so a result an item shows, from a
starting state the run worked out rather than read, is `Inferred`. No label says that the run saw the
system behave: it read what somebody else recorded.

`Decision` is `Pending`, `Keep`, `Change: <what>` or `Drop`, the last three with the name of the person
who decided and the date. `Keep` is refused on `Not observed` and on `Results differ`, since neither
says what would be kept. What each leads to:

| Decision | Gives |
|----------|-------|
| `Keep`, `Change` | A criterion in section 3, in our own words and complete without the scenario, ending with `(SC 1.1)`, or `(SC 1.1, inferred)` where it rests on an `Inferred` one |
| `Drop` | A line in section 4 naming the scenario and who decided, so a client who asked for "the same" sees what they will not get |
| `Pending` | Its question in section 6, and nothing else |

`SC N.M` is the scenario M of behaviour N. Its ID is stable from approval on, as an `AC` ID is.

## `## 3. User stories and acceptance criteria`

One subsection per user-visible outcome:

```markdown
### Story N: <the outcome, in a few words>

As a <role>, I want <outcome>, so that <reason>.

- **AC N.1** Given <state>, when <action>, then <visible result>.
- **AC N.2** Given ..., when ..., then ....
```

Stories are numbered from 1 in the order they appear. Criteria are numbered within their story, so
`AC 2.3` is the third criterion of story 2. Until approval the IDs may move. After it, an approved
requirement is not edited but superseded, per `shared/artifact-paths.md`, and the replacement keeps
the ID of every criterion it carries over and never gives a dropped criterion's ID to a new one,
because a plan or a test case may already cite it.

Every criterion is `Given / When / Then` and checkable by someone who did not write it. One the run
cannot make checkable goes to section 6 as a question instead.

## `## 4. Out of scope`

A list. Each item says what is not being done and, when it is not obvious, who decided or why. An
empty list is replaced by one sentence saying why nothing is excluded.

## `## 5. Assumptions`

A list. Each item starts with `**Assumption:**`, so that no assumption can be read as a fact once
the artifact is quoted elsewhere. An assumption the work depends on also appears in section 6,
asking the person who can confirm it.

## `## 6. Open questions`

A table:

```markdown
| # | Question | Blocks | Must answer |
|---|----------|--------|-------------|
| 1 | <the question, with its options> | <story or AC IDs, or none> | <person (role)> |
```

`Must answer` is a named person with the role in brackets, never "the team", per
`shared/team-roles.md`. A disagreement still open in section 1 is a row here, its question giving
both values and the source of each. `Blocks` names the stories or criteria that cannot be estimated
or planned until the answer comes, so a reader knows how far work can go without it.

A question about a scenario has its `SC` IDs in `Blocks`, one row per behaviour for what the observed
system does and a separate one for keep, change or drop, since two people often answer them. A
requirement can be approved with some scenarios left `Pending`, as with any open question.

Under `--no-interview`, each question the interview would have asked starts with `OPEN:`, and `Must
answer` holds the suggested owner, which is still a named person.

## `## 7. Impacted areas`

A table:

```markdown
| Area | Files |
|------|-------|
| <module, layer, or document group> | <paths, new ones marked new> |
```

These are the places the scan expects the work to reach, not a design. How they change is
`atk:design-doc` or `atk:plan`.

## Under `--lang`

The headings, the story sentence, and the prose follow the language asked for. What other skills
match on does not: the section numbers, the `AC N.M`, `SC N.M`, `S1` and `Story N` IDs, the evidence
labels, the decisions `Pending`, `Keep`, `Change:` and `Drop`, the `**Assumption:**` and `OPEN:` markers, the table column names and their order, the front matter keys, and the `status`
value. A requirement written in Japanese is cited by the same IDs, and its tables read by the same
column names, as one written in English.

## Recording a later answer, `--decide`

`/atk:intake <requirement-path> --decide` takes the place of steps 1 to 5 when an answer about a
scenario comes after the session that wrote it: a fact about the observed system, or a decision. It
records what a person answered and what follows from it, and nothing else. It answers nothing itself,
and opens no material and no system.

**Before any edit.** Without a path, list the requirements that hold a `Pending` scenario or an open
question about one, and ask which; a run with nobody to ask lists them and stops. Refuse in one line, changing nothing:

- a file that is not a requirement, or one with no Observed behaviour;
- one with no `Pending` scenario and no open question about one, unless the prompt changes a decision
  already made;
- one at `SUPERSEDED`, naming its replacement;
- `--observe`, `--design` or `--out` beside `--decide`: new material is a new run.

`--lang` is ignored, saying why: the answer goes in the document's own language. The check Not the
version under review in `skills/design-doc/references/answer-mode.md` holds for a requirement too.

**Collect.** List the open facts and the `Pending` decisions per behaviour, each with the person asked,
and ask in one turn which are answered, by whom, and when. Take from the prompt what it already holds.
Under `--no-interview`, or with nobody to ask, ask nothing and record only what the prompt gives with a
name.

Record each fact and each decision per Recording an answer in `references/observe-app.md`, the one section
of that file this mode opens.

**Edit together** the scenario's row, the criterion or the Out of scope line it gives, and its question.
A fact that changes the visible result of a scenario already decided puts its `Decision` back to
`Pending`, with `was <old decision>` after it, takes out the criterion or the Out of scope line that
decision gave, and asks the approver again in section 6; a fact that leaves the result as it was changes
the evidence alone. A question all of whose scenarios are settled leaves section 6, and the pointer to
it leaves their cells, and one partly settled keeps the rest in `Blocks`; the other questions keep their
numbers. A changed decision writes the new one in the cell with `was <old decision>` after it, and takes
out what the old one gave.

- **At `DRAFT` or `IN REVIEW`**, edit the file in place, move `updated`, leave `status`, and name in the
  session the approver who is reading an older version.
- **At `APPROVED`**, the file is not edited. Write its replacement at a new path: everything carried over
  with its `AC` and `SC` IDs, the answers added, `status: IN REVIEW`, the same approver, and without the
  line that recorded the old approval. Supersede the old file, per Before writing in
  `shared/artifact-paths.md`, with a line under the front matter of each that links the other.

Close by saying which scenarios were settled and how, which criteria and Out of scope lines were added
or taken out, and what is still `Pending`, with whom.
