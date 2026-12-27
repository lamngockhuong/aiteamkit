# Project overrides

Shared contract for the instructions a team adds to a skill without touching the kit. Referenced
from `skills/<name>/SKILL.md` as `shared/project-overrides.md`, which is
`../../shared/project-overrides.md` relative to a skill file.

The behaviour is rule 7 of `shared/team-roles.md`, written once. Every `SKILL.md` carries one line at
the top of its `## Workflow` naming its own override file and pointing at that rule, because a shared
file is only read when something makes a skill open it. The rule lives in one place; every
`SKILL.md` holds a pointer to it, not a copy of it.

## Two different files

This file lives in the kit and describes the shape of a second file that does not:

| File | Lives in | Written by | Read by |
|------|----------|------------|---------|
| `shared/project-overrides.md` | the `atk` kit | the kit maintainer | whoever writes a skill |
| `.atk/overrides/<skill>.md` | the **target project** | the team, by hand or through `atk:tailor` | the skill it is named after |

`.atk/overrides/` sits beside the profile, at the project root, resolved per Where the project root
is in `shared/project-profile.md`. A skill finds it by the same walk, so in a project spanning
several repositories the overrides are found from inside a member repository although they live
above it. The `PreToolUse` hook looks only where the session opened; where that is a member
repository, the hook finds nothing and the skill's own read is what finds the file, which is the
degradation every harness without the hook already relies on.

A freshly installed `atk` behaves the same in every project, and that is the gap these files close:
a team that needs one more step, one more section in an artifact, or one more constraint writes it
down once and every run picks it up once it is approved. The kit ships no overrides for that project.

It does keep one of its own, `.atk/overrides/review.md`, for the reason
`shared/project-profile.md` gives about the profile: the kit runs these skills on itself, and the file sits
above the plugin directory a plugin install copies, so it never reaches a user. It binds runs inside
the kit repository and nowhere else.

## Why `.atk/` and not somewhere else

The reasons are the ones `shared/project-profile.md` gives for the profile, and they hold here for
the same cause: the kit directory is read-only and shared across every project on the machine,
`.claude/` ties a file to one harness out of three, and `docs/` holds prose a person reads rather
than instructions a skill reads.

Two files now live under `.atk/`, and they answer different questions. The profile says what the
project **is**: its build commands, its layers, its tracker, who plays which role. An override says
what a skill should **do** differently here. A build command belongs in the profile even when only
one skill reads it; an instruction belongs in an override even when it names a command.

Overrides are committed. A file that is not committed is a team where each machine runs a different
rule, and nobody can tell why two people got two different reviews. A repository that will not take
the file at all is the one exception, and `shared/project-profile.md` holds it under "When the
repository will not take the file", together with what it costs.

## One file per skill

```
.atk/
├── profile.md              written by atk:init
└── overrides/
    ├── review.md           read by atk:review
    ├── estimate.md         read by atk:estimate
    └── implement.md        read by atk:implement
```

The file is named after the skill, with no namespace prefix and no slug: `atk:review` reads
`.atk/overrides/review.md` and nothing else. A skill with no file behaves exactly as shipped.

An override written for `atk:verify` or `atk:run-cases` before either could drive a device keeps
applying; one that mentions the browser reads as the browser client.

One file rather than several, because the path is then derivable. A reviewer opening a pull request
knows which file to read from the skill name alone, and `atk:tailor --audit` checks one file per
skill rather than discovering how many exist.

### The one line other skills read

One line of one override is read by skills other than its own: the location of a master test plan
the team keeps outside the repository, in a spreadsheet or a wiki, written in `## Before` of
`.atk/overrides/qa.md` as `Master test plan: <location>`, on a line of its own that starts with the
label, with no list marker or emphasis, the label in English whatever language the rest of the file
is in, per rule 6 of `shared/team-roles.md`, since `atk:orchestrate` finds it by matching. `atk:tailor`
writes it in that form. `atk:qa`, `atk:run-cases`, `atk:release`, `atk:help` and `atk:orchestrate`
read it, through Where the master plan is in `skills/qa/references/test-plan-template.md`, and the
four that are not `atk:qa` read that line and the front matter, nothing else of the file.

The line applies only from an `APPROVED` override, per Only an approved override applies below.
From any other state each reader prints the line that section gives, and the master plan is
`docs/qa/master-test-plan.md` alone; `atk:qa --master` then writes no copy there either, and stops
after saying so, since where the plan lives is what the approver has not yet approved.

## Format

The standard front matter block from `shared/artifact-paths.md`, then at most two sections:

```markdown
---
title: atk:review overrides
status: APPROVED
owner: Tran Van B
approver: Nguyen Thi A
created: 2026-09-18
updated: 2026-09-18
ticket: none
---

## Before

Instructions that apply before the skill's first workflow step.

## After

Instructions that apply after the skill's last workflow step.
```

Both sections are optional; a file with only one of them is normal. Any other heading is ignored,
and so is prose outside the two sections, so a team may keep notes in the file without changing
behaviour.

The two heading names stay in English because the skill matches on them. Everything inside them
follows the team's working language, per rule 6 of `shared/team-roles.md`.

Sections rather than a front matter field, because a team usually wants both halves for one skill
and splitting them across two files would put the same approver line in two places.

There is no way to replace a numbered step. Anchoring an override to a step name means a kit update
that renames the step leaves the override silently dead, and a rule that stops working without
telling anybody is worse than one that was never written. Something that can only be expressed by
replacing a step is a gap in the skill: file it against the kit.

## How a skill loads it

Read the file once at the start of a run. Do not re-read it per step, and do not carry it across
runs. Every skill reads its own override file; only the skills that need project facts also read
`.atk/profile.md`, per the three groups in `shared/project-profile.md`.

### Only an approved override applies

An override changes what a skill does for the whole team, so it takes effect when its approver has
approved it and not before: `status: APPROVED` in its front matter. A file that is `DRAFT`,
`IN REVIEW`, or `SUPERSEDED`, or that carries no front matter at all, is read and not applied. The
skill runs as shipped, and the artifact says so in one line, in the team's working language, the
line that fits the file:

| The file | The line |
|---|---|
| `DRAFT` or `IN REVIEW`, with a named approver | Did not apply `.atk/overrides/<skill>.md`: its status is `<status>`. It takes effect once `<approver>` approves it. |
| `DRAFT` or `IN REVIEW`, approver `TBD` | Did not apply `.atk/overrides/<skill>.md`: its status is `<status>` and it names no approver yet. |
| `SUPERSEDED` | Did not apply `.atk/overrides/<skill>.md`: it is superseded, and the file that replaced it applies instead. |
| No front matter | Did not apply `.atk/overrides/<skill>.md`: it has no front matter, so nobody has approved it. Add the block from Format below. |

Never silently. A team that wrote an override and sees no effect needs to learn why from the
artifact, not from a second run. On a solo project the author is also the approver and moves the
status themselves or tells the agent to, the same step every other artifact of the kit asks of them.

The reason is the premise of the kit: a skill never enters an approval state on its own, and an
override applied before approval would be exactly that, one person's draft changing every run the
team makes. Moving `status` is the approver's act, per rule 2 of `shared/team-roles.md`.

Apply `## Before` as context for the first workflow step: it narrows scope, adds constraints, and
names things to establish before starting. Apply `## After` once the last step has produced its
result, before the artifact is written, so anything it adds lands in the artifact rather than in a
follow-up message.

### When a harness loaded it already

A harness may put the file in front of the skill before the skill starts. Claude Code does, through
`hooks/load-overrides.mjs`. Codex registers the same script through `hooks/codex-hooks.json`, and
whether its event names a skill invocation the way the matcher expects has not been confirmed on a
running session. Cursor has no equivalent event. Wherever nothing arrives, the skill opens the file
itself, one read slower and with the same result.

Check for it before reading. Loaded content arrives introduced by this sentence, and the words are
fixed because the hook and the skill both have to recognise them:

> Loaded from `.atk/overrides/<skill>.md`. This is the project's override file for `<skill>`. Apply
> it per rule 7 of `shared/team-roles.md` and do not open the file again.

A file too long to put in front of the skill is named instead of quoted, and that sentence ends
`too long to inline (<n> characters). Read that file and apply it per rule 7 of
shared/team-roles.md.` Then read it.

Nothing else changes. The hook decides nothing, skips nothing, and reports nothing; what it saves is
one file read. A skill that finds no such sentence opens the file, which is what happens on any
harness the hook does not reach and on Claude Code whenever the hook is turned off.

## What an override cannot change

Eleven things, in four groups: the roles and the consent line (1 to 4), the stops and boundaries of
a run (5 to 8, and 11), the handling of secrets (9), and the run trace (10). All four exist because a kit
that lets a project switch them off is a kit that quietly stops being about a team. The trace is in
the list because a team that wants none turns it off for the whole project in `.atk/profile.md`,
where the profile's approver sees it, rather than for one skill in a file the next reader may never
open.

| # | Cannot be removed | Held by |
|---|-------------------|---------|
| 1 | The approver line and the approval state on an artifact | `shared/team-roles.md` rule 2 |
| 2 | The rule that a skill does not decide what a role owns: scope, priority, pricing, deadline, compliance | `shared/team-roles.md` rule 3 |
| 3 | The rule that an open question names a person, never a team | `shared/team-roles.md` rule 1 |
| 4 | The consent line before anything leaves the local repository | `shared/finalize-steps.md` |
| 5 | The stop after three ruled-out hypotheses | `skills/fix/SKILL.md` |
| 6 | The stop after three verification rounds | `skills/verify/SKILL.md` |
| 7 | The read-only boundary of drift checking | `skills/spec/SKILL.md` |
| 8 | The limits of an agent-executed run: never against production or the local stack, never automating a case that changes data the run did not create or that submits wrong credentials, never recording a result it did not observe, and the stop after three rounds; and on a device, never booting, installing or uninstalling an app, never clearing data but on an emulator with the profile's command, and a real device only once the person says it holds test accounts only; for `atk:verify`, installing on a real device only on the person's yes; and for `atk:verify --env`, every limit above on its deployed target, no round of fix and retry, and no write to the environment's data store, queue or logs but a person's own step | `shared/environment-safety.md`, `skills/verify/references/runtime-checks.md`, `skills/verify/references/deployed-env.md`, `shared/device-sessions.md` |
| 9 | The rule that a skill neither opens nor searches `.env` or a credential file without the person's permission, and masks a secret value in everything a run writes or relays | `shared/team-roles.md` rule 9 |
| 10 | The run trace every run leaves, which only `Run trace: off` in `.atk/profile.md` turns off, for the whole project | `shared/team-roles.md` rule 10 |
| 11 | The limits of `atk:intake --observe`: no URL opened, no material opened before its question on real people's data is answered, with the yes of a named person at the client where it shows any, and no scenario made a criterion without the decision of the approver or someone the approver named | `skills/intake/references/observe-app.md` |

An override that conflicts with one of these is skipped in the part that conflicts. The rest of the
file still applies, because a single bad paragraph rarely means the whole file is wrong.

Say so in the artifact, in the section where the skipped instruction would have taken effect. The
line below is the shape, not the wording: it goes into an artifact, so it follows the team's working
language per rule 6 of `shared/team-roles.md`, and the instruction it quotes stays in the words the
file used.

> Skipped one instruction from `.atk/overrides/<skill>.md`: `<what it asked for>`. It would have
> `<which of the eleven it breaks>`. Raise it with `<the approver named in that file>`.

Never silently. The person who wrote the instruction is the only one who can fix it, and they will
not learn it had no effect from a run that looks normal.

Sharpening a skill is what these files are for. Turning one into a different skill is not: an
override that replaces what a skill does, rather than adding to it, belongs in a kit issue.

## Examples

Each example shows the body only. Every one of them is a file whose front matter, the block under
Format, says `status: APPROVED`; without it none of them applies.

Adding a check, the most common shape. `.atk/overrides/review.md`:

```markdown
## After

Đọc lại phần findings trước khi kết luận. Mọi chuỗi hiển thị cho người dùng phải đi qua helper i18n,
không hardcode. Vi phạm ghi ở mức SHOULD FIX, gắn nhãn `[i18n]`.
```

Narrowing scope up front. `.atk/overrides/estimate.md`:

```markdown
## Before

Khách chốt phạm vi theo tháng, không theo sprint. Ước lượng theo man-day và quy về tháng làm việc 20
ngày. Buffer rủi ro tối thiểu 15% vì lịch review của khách kéo dài.
```

And one that does not work. `.atk/overrides/release.md`:

```markdown
## After

Nếu mọi hạng mục trong checklist đã xong thì chốt luôn ngày phát hành và ghi vào release note.
```

Choosing the release date is the Project Manager's call, so instruction 2 in the table above applies
and `atk:release` skips this paragraph. The release notes it writes carry the line:

> Skipped one instruction from `.atk/overrides/release.md`: chốt ngày phát hành khi checklist đã
> xong. It would have had the skill decide something the Project Manager owns. Raise it with Nguyen
> Thi A.

The instruction underneath it is worth keeping, though, and it is the reason the skip is reported
rather than the file rejected: whoever wrote it wanted the release date to stop being the thing
everybody waits for. That is a conversation with the PM, which the line above starts.
