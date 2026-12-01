---
title: Before-and-after runtime evidence for atk:fix, atk:verify and atk:run-cases
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-30
updated: 2026-12-01
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-11-30, by instruction to the agent.
Amended on 2026-12-01 by instruction of Lam Ngoc Khuong, because the feature has not been released:
AC6, AC7, forks 1, 4 and 6.

# Before-and-after runtime evidence for atk:fix, atk:verify and atk:run-cases

## In short

A run of `atk:fix` on a client project fixed four logging defects of an API and proved each with a
test that failed on the old code and passed on the new one. A technical reviewer was satisfied. The
person who asked was not: after reading the report they still could not see what the server printed
before the fix and what it prints now, and asked for exactly that. Nothing in the kit produces that
pair today. `atk:fix` accepts a red test as its "before", and `atk:verify` only ever runs the code as
it stands.

This design adds the pair in three waves. Wave 1 changes only text: a new shared file,
`shared/before-after-evidence.md`, says how a before-and-after pair is chosen and shown, with the
verbatim output always present beside any summary; the fix report gains a mandatory
`Before and after` section; step 1 of `atk:fix` keeps a runtime sample of the original code when the
symptom is runtime output; and the clean review loop asks in the chat whether to run `atk:verify`,
with `--baseline` preselected for a runtime symptom. Wave 2 adds `atk:verify --baseline <ref>`,
which runs the same cases on a temporary worktree at `<ref>` and then on the working tree, one after
the other, and two optional profile lines it needs. Wave 3 records video and a Playwright trace when
the defect shows on a screen, in `atk:verify` for both halves and in `atk:run-cases` for the current
state on a deployed environment. Lam Ngoc Khuong approves, as Tech Lead.

## Requirement

The analysis report `plans/reports/analysis-261130-0757-before-after-runtime-evidence.md` (local,
not committed), with its eleven decisions recorded by Lam Ngoc Khuong on 2026-11-30 in its
section 6. Restated as the criteria this design must meet:

- **AC1.** Every fix report carries a `Before and after` section: per fixed behaviour, the input,
  the output on the original code and the output on the fix, side by side and in the same form,
  with the verbatim output below the table. A row whose runtime output could not be obtained says
  why. A build or type error uses the compiler output as its pair.
- **AC2.** When the review loop of `atk:fix` comes out clean, the offer of `atk:verify` is a
  question in the chat. For a defect with a runtime symptom it preselects `--baseline`; nothing runs
  without the person's yes, and a refusal is recorded.
- **AC3.** At step 1, `atk:fix` keeps a runtime sample of the original code when the symptom is a
  log line, a response or a screen.
- **AC4.** `atk:verify --baseline <ref>` runs the same cases on `<ref>` and on the working tree, in
  sequence, never checking out over the person's working tree, and reports each pair, separating
  cases that prove the fix (wrong on the baseline, right now) from cases right on both.
- **AC5.** The run proposes the evidence form from where the defect shows, with the reason; text is
  always present; the person may choose text, video, or both. No flag.
- **AC6.** Video and trace files go to a path git ignores, checked with `git check-ignore -q` before
  the write, judged by its exit status, since `-v` exits 0 on a negation pattern for a path that is
  not ignored; the report links the path; attaching to a pull request or an issue happens only on
  request.
- **AC7.** `atk:run-cases` records video and trace of the current state on a deployed DEV or
  staging environment. The trace and a saved login state are kept only on the yes of the person who
  started the run, to a question saying they hold the session cookies and any HTTP Basic password;
  on a no, only the video is kept.
- **AC8.** Two optional lines in the Verify section of the profile: the ignored configuration files
  the start command needs, and the log configuration for evidence. Without them the run asks once,
  at its start.
- **AC9.** Recording on local or develop needs no further question; on any other environment the
  run first asks whether its data is real and whether it may be recorded.

## Current state

**`atk:fix` takes a red test as its "before".** Step 5 of the investigation accepts exactly one of
three forms, a red test, a direct reproduction, or the responsible lines with a check
(`plugins/atk/skills/fix/references/investigate.md:77-85`). Step 0 copies the failure verbatim and
calls it "the baseline the final verification compares against" (`:12-22`), but nothing asks for that
baseline to be runtime output. The report keeps the "before" in section 3, Evidence
(`plugins/atk/skills/fix/references/report-template.md:89-99`), and the "after" in section 6,
Verified, as a re-run of the reproduction showing it no longer reproduces (`:146-153`). Two sections
apart and usually in two forms: in the run above, a vitest failure and a line reading "479 passed".

**The offer of `atk:verify` is easy to skip.** `plugins/atk/skills/fix/SKILL.md:211-213` defers to
`plugins/atk/shared/review-fix-loop.md:220-232`, which calls the handoff "an offer and not an
automatic step". The definition of done asks only that the report say whether `atk:verify` was
offered and ran (`plugins/atk/skills/fix/SKILL.md:290`). The run above wrote "not offered" with a
reason and never asked; the person learned of it only by asking.

**`atk:verify` has no notion of a baseline.** Its scope hands "proving the cause of a defect" to
`atk:fix` (`plugins/atk/skills/verify/SKILL.md:30`). It starts the application from the working tree
(`plugins/atk/skills/verify/references/runtime-checks.md:147-180`), captures the whole log from
before the start (`:212-219`), and reports each case as Sent, Received, Asserted, Result
(`plugins/atk/skills/verify/references/report-template.md:80-92`). What a baseline run needs is
mostly there already: the inventory, record and confirmed cleanup of `## Process management`
(`plugins/atk/skills/verify/SKILL.md:203-243`), and the check of a data store against the branch's
migrations, which stops and asks on any mismatch
(`plugins/atk/skills/verify/references/runtime-checks.md:15-40`).

**Screens are evidenced by screenshots only.** `atk:verify` keeps them beside its committed record
(`plugins/atk/skills/verify/references/ui-checks.md:88-100`, path in
`plugins/atk/shared/artifact-paths.md:154`). `atk:run-cases` takes a screenshot at the moment a case
fails, keeps it under `docs/derived/run-cases/<run-id>/evidence/` until the person confirms it, and
only then moves it beside the record
(`plugins/atk/skills/run-cases/references/execution.md:203-225`). No file under `plugins/` mentions
video, a Playwright trace, or a screen recording. Both skills drive the browser through "the
harness's browser automation" (`plugins/atk/shared/host-capabilities.md:117-141`), which may or may
not record video on a given machine.

**The profile knows how to start the app, not what it needs that git ignores.** The Verify section
holds start, readiness, logs, side effects, `Prepare`, shared stores, cleanup and the local-only
check (`plugins/atk/shared/project-profile.md:191`). A worktree at another commit carries none of
the ignored files the start command reads, such as `apps/api/.env.local`, and in the run above that
cost two permission rounds in the middle of the run.

**Why the obvious approach does not work.** The obvious approach is to check out the old commit,
run it, and check out the fix again. It overwrites the person's working tree, which `atk:verify`
promises never to do (`plugins/atk/skills/verify/SKILL.md:96-97`, a tree not at the pull request's
head "is asked about, never checked out").

**A manual run showed it works.** On 2026-11-30 the pair was produced by hand for the four defects
above, following this design's wave 2: a worktree at the original commit, build, start, seven
requests, then the same on the fix. Under two minutes of machine time per side. The fifteen lessons
of section 5b of the analysis report are the requirements of forks 2 to 4 below.

## Decision criteria

1. **The reader sees the server's own output**, verbatim, not the agent's description of it.
2. **No duplicated machinery.** Starting, inventory, cleanup and the local-only check exist once.
3. **The person's working tree and shared data are never touched** by a baseline run.
4. **Cost to the person.** Questions asked once, at the start; nothing runs on an assumed yes.
5. **Effort and reversibility** of the change to the kit.

## Options

### Option A: a new skill, `atk:evidence` (the default pick)

A skill of its own that takes a fix, builds both commits, runs the reproduction on each, and writes a
before-and-after record. It reads well in the `/` menu and keeps `fix` and `verify` untouched.

It loses on criterion 2: it needs every rule of `atk:verify`'s `## Process management`, its
local-only check, its data-store check and its device rules, copied or cited, and two copies drift.
It has no approver and no artifact the team did not already have, which is the bar `spec` cleared
and `simplify` did not. And it costs the twelve file groups of `CONV-001`.

### Option B: `atk:fix` runs the baseline itself

Step 1 of `atk:fix` already reproduces the defect; let step 4 start the application on both
commits and compare. No new flag on `atk:verify`.

It loses on criteria 2 and 4. `atk:fix` starts no long-running process today, and `## Process
management` would have to move into it. A person who wants the pair for a change that is not a fix,
a behaviour change from `atk:implement`, has no way to get it.

### Option C: `atk:verify --baseline`, a shared rule file, and the fix report as its reader (chosen)

The rule for what a pair is and how it is shown goes in `shared/before-after-evidence.md`, read by
`atk:fix`, `atk:verify` and `atk:run-cases`. Running the baseline is a mode of `atk:verify`, which
already owns starting, inventory and cleanup. `atk:fix` keeps its runtime sample at step 1 and asks
for the verify run when its loop is clean.

### Scores

| Criterion | A: new skill | B: inside `fix` | C: `verify --baseline` |
|-----------|--------------|-----------------|------------------------|
| 1. Server's own output | yes | yes | yes |
| 2. No duplicated machinery | no, copies process rules | no, moves them | yes |
| 3. Working tree untouched | yes, with a worktree | yes, with a worktree | yes, with a worktree |
| 4. Questions once, no assumed yes | yes | weaker: `fix` has no start-of-run inventory | yes |
| 5. Effort and reversibility | high, twelve groups | medium, but hard to undo | medium, each wave reverts alone |

## Chosen approach: Option C

### Layout

```
plugins/atk/shared/before-after-evidence.md           new; the rules every reader shares
plugins/atk/skills/fix/references/report-template.md   section 6c, Before and after
plugins/atk/skills/fix/references/investigate.md       step 0 keeps a runtime sample
plugins/atk/skills/fix/SKILL.md                        steps 1, 4 and 6, definition of done
plugins/atk/shared/review-fix-loop.md                  When the loop comes out clean
plugins/atk/skills/verify/SKILL.md                     --baseline, invocation, workflow pointer
plugins/atk/skills/verify/references/baseline-run.md   new; the two runs
plugins/atk/skills/verify/references/report-template.md  the paired cases
plugins/atk/skills/verify/references/ui-checks.md      wave 3: video and trace
plugins/atk/skills/run-cases/references/execution.md   wave 3: video and trace of a failing case
plugins/atk/shared/project-profile.md                  wave 2: two optional Verify lines
plugins/atk/skills/init/references/                    wave 2: asks for the two lines
```

`SKILL.md` of `fix` and `verify` are at 299 and 297 lines. The ceiling is 500 since
pull request #230, so each takes the few pointer lines it needs; every procedure goes in a reference.

### Fork 1: what `shared/before-after-evidence.md` holds (wave 1)

Three readers need the same answers, so the file sits in `shared/` per the DRY rule of `CLAUDE.md`.

- **The pair.** One row per fixed behaviour: input (request, command, interaction), output on the
  original code, output on the fix, in the same form. A summary table, then below it the verbatim
  output of each case, "before" then "after" in one code block. Only fields unrelated to the case
  may be dropped, and long strings shortened, and the block says what was dropped. Every summary of
  the pair, the one in the chat included, travels with at least one verbatim pair, since each
  retelling lost a detail in the run above (lesson 14).
- **Choosing the form.** The run proposes a form from where the defect shows and says why; the
  person may change it to text, video, or both:

  | Shows in | Proposed | Why |
  |----------|----------|-----|
  | A sequence of steps in a web UI | text, video and `trace.zip` | text describing it runs long; a trace holds DOM, network and console per step |
  | A screen of an app on a device | text and a screen recording | the device rules of `atk:verify` already apply |
  | Log, API response, header | text: the lines side by side | a video of a terminal cannot be searched |
  | Data, side effect | text: the query and its result | the evidence is the data |

  Text is always present: steps, test data, expected and actual result, enough for QA to rerun the
  case without the video.
- **Controls.** At least one case that behaves the same on both sides and should (lesson 5), so the
  table proves "right" and not only "different". Status codes are compared too (lesson 7).
- **A row that cannot run** says so with the reason (lesson 8), such as a branch the local stack
  cannot trigger.
- **Data.** Cases use synthetic values (`a@example.com`); the output goes through
  `shared/secret-scan.md` in `mask` mode before it is written anywhere a person reads.
- **Where media goes.** Any path git ignores, `docs/derived/<skill>/<run-id>/media/` by default,
  confirmed by `git check-ignore -q` on the exact path before the write, judged by its exit status,
  since `-v` exits 0 on a negation pattern for a path that is not ignored, as Persistence in
  `shared/artifact-paths.md` does for reports. The report links the path. Posting media to a pull
  request or an issue crosses the consent line of `shared/finalize-steps.md`.
- **Recording and real data.** On the local stack or on develop, recording needs no further
  question. On any other environment, the run asks first whether its data is real and whether it
  may be recorded.
- **Keeping it.** The lines the report needs are copied into it when the run ends, after the mask;
  the case and extraction scripts are kept beside the media, at the same ignored path, so QA can
  rerun them (lesson 15).

### Fork 2: the fix report and step 1 of `atk:fix` (wave 1)

- New section `## 6c. Before and after` in `plugins/atk/skills/fix/references/report-template.md`,
  after 6b, per fork 1. Mandatory in every report that has a section 6; skipped in the same three
  cases as section 5. Its form follows the defect: runtime output for a runtime symptom, compiler
  output for a build or type error, the reason for any row with neither.
- `In short` quotes one representative verbatim pair, per `shared/plain-writing.md`.
- Step 0 of `investigate.md`: when the symptom is a log line, a response or a screen, keep a runtime
  sample of the original code beside the red test, at the ignored path of fork 1. It is the "before"
  of section 6c when no baseline run follows. Without a running stack, the step says so and the
  section's row carries the reason.
- `plugins/atk/skills/fix/SKILL.md`: steps 1 and 4 point at section 6c, and the definition of done
  gains one item for it.

### Fork 3: the offer becomes a question (wave 1)

`When the loop comes out clean` in `shared/review-fix-loop.md` changes from "offer it" to: ask the
person in the chat, as a question with options, whether to run `atk:verify`. For a fix whose
symptom is runtime output, the option preselected is `--baseline` with the captured reproduction as
its cases. The run never decides "not offered" on its own. A no is written in section 6b with who
answered. `atk:implement` reads the same section, and for it nothing changes but the form of the
offer: there is no defect, so no option is preselected.

### Fork 4: `atk:verify --baseline <ref>` (wave 2)

`<ref>` defaults to the commit the fix started from, its progress log's `start`, when `atk:fix` asks
for the run, and to the merge-base of the working tree with the main branch otherwise. The procedure
lives in
`plugins/atk/skills/verify/references/baseline-run.md`:

1. **Questions first, once.** Before any build: the ignored configuration files the start command
   needs, from the profile's new line or asked (lesson 1); the person's yes to copying them into the
   worktree; and, when the diff between `<ref>` and the working tree adds a migration, whether to
   drop the baseline or set up a separate store, since the baseline on the new schema can fail for
   another reason.
2. **A temporary worktree** at `<ref>`, `git worktree add` under the run's ignored directory,
   dependencies installed with the lockfile frozen. Never a checkout over the person's tree.
3. **Same mode, same log configuration** on both sides: the profile's start command in its build
   form, not watch mode, and the log settings of the profile's new evidence line, so both sides log
   the same fields (lesson 2). Package scripts are preferred over paths into build output
   (lesson 12).
4. **Sequential.** Baseline first, cleanup confirmed, then the working tree. Port, database and
   queue are shared, so the two never run at once. The inventory and cleanup of `## Process
   management` run around each side.
5. **One case script, one extraction script**, written once, run on both sides; the table is built
   from the extraction's output, never copied by hand (lesson 3). The key joining a request to its
   log line is never the behaviour under test (lesson 4).
6. **Prove each side is what it claims.** The commit of each side is recorded, and at least one case
   differs between them; a build cache hit is fine but the behaviour is the proof (lesson 9).
7. **Score.** A case wrong on the baseline and right now proves the fix. A case right on both is a
   control, or proves nothing about the fix, and is listed apart. A case wrong now is a fail, and
   goes to step 4's retry like any other.
8. **Security.** A baseline of a security defect reproduces the vulnerability on purpose, so it runs
   only behind the existing local-only check, with synthetic data.
9. **Cleanup verified** (lesson 10): stop by process group, inventory the port, `git worktree
   remove`, then `git status` on the person's tree; all four outputs in the report.

The report template gains a paired form of section 3, Cases: Sent once, Received and Asserted for
each side, and the verdict of item 7.

### Fork 5: two optional profile lines (wave 2)

In the Verify section of `shared/project-profile.md`:

- `Start needs`: the ignored files the start command reads, by path, never their content.
- `Evidence log`: the environment settings that make the log machine-readable and complete for
  evidence, such as `LOG_PRETTY=false LOG_LEVEL=debug`.

Both optional. Missing, the baseline run asks once, at step 1 of fork 4. `atk:init` proposes them
when it finds ignored files the start script loads, and leaves them out otherwise.

### Fork 6: video and trace (wave 3)

`atk:verify`, in `references/ui-checks.md`:

- **How it is recorded.** Through the harness's browser automation when it can record video;
  otherwise through the project's own Playwright, when the project has it, with `video` and `trace`
  turned on for a script written at the ignored path of fork 1. Neither present: the run asks before
  installing anything, and falls back to text with the reason in the report. The automation is never
  named by its plugin, per `shared/host-capabilities.md`.
- **Only the reproduction is recorded.** Login and setup run before recording starts, for example
  from a saved storage state.
- **A timing defect that does not show** in the recording is written as recorded with the defect
  absent, with the number of attempts. Never dropped in silence.
- On a device, the screen recording follows `shared/device-sessions.md`, the confirmed serial on
  every command.
- Under `--baseline`, both sides are recorded and linked side by side.

`atk:run-cases`, in `references/execution.md`: the same recording of a failing case, current state
only, since a deployed environment cannot run the baseline. It goes under
`docs/derived/run-cases/<run-id>/media/`, the shared media path, per the answer to O2 of the plan,
and follows the rule of the screenshots: shown to the person who started the run, who confirms it
carries no real data, before the record links it. A trace and a saved login state hold the session
cookies and, behind an HTTP Basic gate, the gate's password, so they are kept only on that person's
yes to a question that says so, asked before any case runs, and recorded as a `gate` line of the
run trace and a line of the record; on a no, only the video is kept. This is the one bounded
exception to the rule of `skills/run-cases/references/environment-safety.md` that a credential is
never written anywhere. A
recording is never moved beside the committed record, unlike a screenshot: its size and the data a
moving picture can catch keep it at the ignored path.

### Data model and migration

`N/A` for the kit. The profile gains two optional lines (fork 5); a profile without them stays
valid.

### API contracts

The new flag `--baseline <ref>` on `atk:verify`, with its `argument-hint`, `## Invocation`,
`README.md` and both `skills-overview.md` updated as `CLAUDE.md` asks for a flag. The fix report
gains section 6c; the verify report a paired case form. No other skill's input changes.

### Backward compatibility

Additive. A fix report written before wave 1 stays valid. A project with no `Start needs` line is
asked instead. A run of `atk:verify` without `--baseline` is unchanged. An override that removes
the verify offer keeps removing it; one that removed the question form is not possible, since the
offer was never a question before.

### Rollout and rollback

Three waves, each its own pull request and each revertible on its own, since wave 2 only adds a
flag and wave 3 only adds recording. Wave 1's section 6c can say "no runtime pair, baseline not
run" until wave 2 lands. A revert reaches users only through a release of `atk`.

### Observability

The run trace records the question of fork 3 as a `gate` line and each side of a baseline run as
`step` lines. The report holds both commits, the inventory before and after each side, and the four
cleanup outputs.

### Security and permission impact

A baseline run reproduces a defect on purpose, a vulnerability included, so it is local only, with
synthetic data, and its output is masked before it reaches any file. Copying ignored configuration
files into the worktree reads nothing: the files are copied by path on the person's yes, never
opened, as rule 9 of `shared/team-roles.md` requires. Media stays out of git and out of any
outside service until the person asks.

### Performance

Measured once by hand: worktree and frozen install 34 s, build 27 s, start 9 to 14 s, cases a few
seconds; under two minutes of machine time per side. The cost that matters is the questions, which
fork 4 moves to the start.

## Traceability

| Criterion | Where the design answers it |
|-----------|-----------------------------|
| AC1 | Forks 1 and 2 |
| AC2 | Fork 3 |
| AC3 | Fork 2, step 0 |
| AC4 | Fork 4 |
| AC5 | Fork 1, Choosing the form |
| AC6 | Fork 1, Where media goes |
| AC7 | Fork 6, `atk:run-cases` |
| AC8 | Fork 5 |
| AC9 | Fork 1, Recording and real data |

## Open questions

None open. The three questions this design listed are answered below.

### Answered

| Question | Answer | Answered by | Date | Relayed by |
|----------|--------|-------------|------|------------|
| 1. The names of the two profile lines, `Start needs` and `Evidence log`. Blocks fork 5 | ok | Lam Ngoc Khuong | 2026-11-30, the date of the answer | |
| 2. The default media path, `docs/derived/<skill>/<run-id>/media/`. Blocks fork 1 | ok | Lam Ngoc Khuong | 2026-11-30, the date of the answer | |
| 3. Whether `atk:implement`'s offer preselects `--baseline` for a behaviour change. Fork 3 says no. Blocks fork 3 | Không | Lam Ngoc Khuong | 2026-11-30, the date of the answer | |

Each answer confirms what the design already said, so no other section changed.

## ADR

`docs/adr/0019-before-after-evidence-through-verify-baseline.md`.

## Reviewers

Lam Ngoc Khuong, Tech Lead, approves. No SRE or QA is named in `.atk/profile.md`.
