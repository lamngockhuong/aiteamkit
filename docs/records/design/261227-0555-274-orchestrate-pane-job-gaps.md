---
title: atk:orchestrate reads a pane job's stop from its file, checks the input before it sends, and prepares the worktree
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Approved by Lam Ngoc Khuong on 2026-12-27, by instruction to the agent.

# atk:orchestrate reads a pane job's stop from its file, checks the input before it sends, and prepares the worktree

Issue: https://github.com/lamngockhuong/aiteamkit/issues/274. Required reviewer: the Tech Lead, Lam
Ngoc Khuong, who approves. The profile has no BrSE/BA, QA or SRE row, and nothing here is deployed.

## In short

A job of `atk:orchestrate` asks "Which of the two layouts do you want?" in ordinary text and ends its
turn. Its pane now looks exactly like the pane of a job that finished. The coordinator opens the
result file, finds `state: running`, and may record a failure where there was a question.

The issue lists four gaps of this kind. All four hold against the text of the skill today, two of them
with a correction. This design closes them:

1. **Questions.** A job writes `state: needs-person` and its `stop:` line before it asks, on every
   run. The coordinator tells a job waiting for a person, one waiting on its own command, a forgetful
   one and a dead one apart from the file and from whether the agent is still there.
2. **Waiting.** Where the harness runs a command in the background and reports its end, the wait runs
   there, and the person can talk to the coordinator meanwhile. Elsewhere nothing changes.
3. **Typed text.** Before each send the coordinator reads the pane's input. With text in it, nothing is
   sent and the person is told which pane.
4. **Dependencies.** The coordinator runs the profile's `Setup` command in a piece's worktree before
   its first code job, shown in the proposal and approved with it. Heavy commands take turns only
   through a command the approver names; otherwise the proposal says that they do not.

They ship as three changes: 1 with 3, then 2, then 4. Whether a coordinator can tell typed text from a
suggestion the agent shows by itself is not known, so a spike of one hour comes first.

## Requirement

From the issue's desired outcome:

| AC | Restated | Served by |
|----|----------|-----------|
| 1 | On every run a pane job writes `needs-person` and its `stop:` line before it asks; at rest with an unanswered `stop:` line is a gate; `agent ended` stays for an agent that ended without one | Point 1 |
| 2 | The wait may run in the background where the harness reports its end; no turn ends with a job running and no wait on it; elsewhere today's wait stays | Point 2 |
| 3 | The input is read before a send where it can be; with text in it nothing is sent and the person is told; where it cannot be read, the proposal says so | Point 3 |
| 4 | The proposal says how a code piece gets its dependencies, with the project's command and the cost; heavy commands take turns, or the proposal says they do not | Point 4 |
| 5 | Each point is tried in a real run with panes, and the result recorded | Trying each point |

## Current state: what holds and what does not

Read on 2026-12-27 at `6df6a2d`. Nothing was reproduced in a run with panes. Paths below are under
`plugins/atk/skills/orchestrate/references/` unless they say otherwise.

**Point 1 holds, and reaches further than the issue says.**

- A pane job "asks in its pane and waits" (`job-prompt.md:50`). Only `--unattended` adds that the
  `stop:` line is written first (`job-prompt.md:52-56`).
- A file still at `running` is `failed`, kind `agent ended`, once the agent ended (`job-prompt.md:97-98`).
  The text does not say whether an agent at rest has ended, so the reading is left to the run.
- **Correction: `--unattended` does not escape it.** The `stop:` line is read when a pane is
  `blocked` (`ways-to-run.md:103-113`), and a pane at rest goes to Done instead
  (`ways-to-run.md:114-116`). The line would be there, and no step would look for it.
- **Not in the issue: the answer has no way back.** "Nothing is typed into a pane that is not at a
  prompt" (`ways-to-run.md:108-109`). A plain-text question leaves no prompt open, so even a
  coordinator that recognised it could not deliver the person's answer.

**Point 2 holds for panes only.** The wait is kept inside the turn (`ways-to-run.md:88-98`,
`SKILL.md:151` of the skill). The subagent way already does what the issue asks: the harness's notice
is the wait, and no turn ends unless that notice will arrive (`ways-to-run.md:132-134`).

**Point 3 holds.** Send reads the agent's state (`ways-to-run.md:79-81`) and Blocked reads it again
before an answer (`ways-to-run.md:106-109`). Neither reads the input.

**Point 4 holds in part.**

- Nobody is told to install anything: Per piece (`worktrees.md:113-144`) goes from the branch to the
  profile to the run state. One sentence does assume an install, inside the job
  (`unattended.md:49-51`), and no prompt tells the job so.
- The command itself already has a home. The profile keeps a `Setup` line under Commands
  (`plugins/atk/skills/init/references/profile-template.md:78`), read today by `atk:verify --baseline`
  alone, which installs in a worktree of its own
  (`plugins/atk/skills/verify/references/baseline-run.md:81-83`). It is recorded without the frozen
  lockfile flag on purpose (`plugins/atk/skills/init/references/detection.md:193-196`), so running it
  as it stands can rewrite the lockfile.
- Nothing speaks of heavy commands running at once. `--concurrency` is capped by the machine, by the
  number of agents and not by what they run.

**What was tried on 2026-12-27, without starting an agent.**

| # | Tried | Seen | What it means |
|---|-------|------|---------------|
| T1 | In a scratch repository, a hook manager's install step, which sets `core.hooksPath` to a generated directory git ignores, run in a worktree | The hash of the **common** `config` changed on the first install and on no later one | The first install trips the guard of `worktrees.md:160`; the next ones do not |
| T2 | A commit in a new worktree of that repository, before and after the install | No hook ran before; the hook ran after | Installing is what makes commit hooks fire in a worktree. Under `--unattended` a commit that fires one parks its chain (`unattended.md:60-62`) |
| T3 | The help of the multiplexer on one machine | It reports two states at rest, both meaning ready for input, and warns that neither proves an unfamiliar dialog was recognised | At rest is not proof that no prompt is open |
| T4 | The screen of a working agent's pane, read as plain text and with styling | The input line was there, empty, in both | The input can be read on at least one pair of tools. Text in it was not tried |

**Observed the same day in another session, outside `atk:orchestrate`, and reported to this one (T5).**
An agent ran a test suite. After 10 minutes its harness moved the command to the background by itself.
The agent ran it again in the background and ended its turn, and its pane read as finished. About 12
minutes later the command ended and the agent went on by itself. So an agent at rest may be neither
waiting for a person nor finished, and telling a job not to end its turn does not prevent it.

## Decision criteria

1. **Rule integrity.** Nothing answers for a person, and no keystroke reaches a permission prompt.
2. **A wrong reading is cheap.** What happens when the machine reports something false.
3. **No dependence on one tool.** The kit names a capability by what it does.
4. **Reach and upkeep**: files, and what a job has to remember.
5. **Reversibility.**

## Point 1: a question asked in plain text

| Option | Integrity | Wrong reading | Tools | Reach |
|--------|-----------|---------------|-------|-------|
| **A. Keep today's text** (the default) | Good | A question becomes a failed job, and its chain stops | None | None |
| **B. The file first, then the question** (chosen) | Good | A forgotten line costs one reminder | None | Four reference files |
| **C. Make every job ask through a dialog** | Good | A CLI without one is back at A | Needs a dialog in each CLI | Small |
| **D. The coordinator reads the screen at rest and judges** | Weak: it guesses what a question is | Any closing sentence can look like a question | Needs readable screens | Small |

A loses the work of a job that did nothing wrong. C helps where it exists, but a long question or a
free-text answer does not fit a dialog, and a pane may fold its options. D puts a judgement where a
file can hold a fact, and the skill already rules the screen out as a source of results. B costs one
instruction the job must remember, so it comes with a check for when it does not.

### What a job does

On every run, before it asks anything:

1. It writes one `stop:` line per question, word for word, with the person it is for.
2. It sets `state: needs-person`, then asks, and ends its turn or waits at its dialog.
3. When the answer arrives, its **first** act, before any work, is to add `| answered by: <name>` to
   those lines and set `state: running`. The last `state:` line of the file is the current one.

The answer to a question asked at rest is sent as a line naming who gave it and which `stop:` lines it
answers, then the answer verbatim, the way Send sends a prompt. That line gives the job the name for
step 3. Where the person answered in the pane and gave no name, the job writes
`answered by: not stated`, never a guess.

`recommends:` stays for `--unattended` only.

### A job that waits on its own command

A job is told to wait for a command inside its turn where it can. By T5 that is not enough: a harness
may move a long command to the background, and the agent then ends its turn and is woken when the
command ends. How the job reports it was compared:

| Way | Verdict |
|-----|---------|
| Tell the job never to end its turn | Not enough alone: the harness decides, not the job |
| A fifth `state:` | Rejected: the job is still running, and every reader of the four states would change |
| **A `waiting on:` line in the result file** (chosen) | The file already says why a job stopped, on every way and every machine |
| What the multiplexer says of the processes in the pane | Optional evidence only, since not every multiplexer says it |

The line is written before the turn ends, while `state:` stays `running`:

```
waiting on: <the command, masked> | since: <HH:MM> | check by: <HH:MM>
```

`check by` is when the job expects the command to have ended, by its own estimate. The coordinator
takes the job's deadline instead where that comes first, or where the time is missing or unreadable.
The job's first act when it goes on is to set `waiting on: none`. A file without the line reads as
`none`.

### How the coordinator reads a pane

The run state records each answer it sends, `<time> answered: <job> stop <n> by <name>`. So it can
tell a new question from one it already answered. A `stop:` line is **open** when neither the file nor
the run state holds an answer to it, and the run state holds no `continued: D<n>` for it. A line of
kind `offer` is never open: it was declined, and waits for the close.

```mermaid
flowchart TD
  P["Read the pane, then the result file"] --> G{"Is the agent<br/>still there?"}
  G -->|no| D{"State done<br/>or failed?"}
  D -->|yes| E["Read the result"]
  D -->|no| U{"Open<br/>stop line?"}
  U -->|yes| R2["Gate: relay it, then<br/>start the job again"]
  U -->|no| F["failed, agent ended"]
  G -->|yes| W{"Pane state"}
  W -->|working| K["Keep waiting"]
  W -->|blocked| B["Blocked, as today"]
  W -->|at rest| S{"File says"}
  S -->|"done or failed"| E
  S -->|"needs-person,<br/>an open stop line"| R["Gate: relay it"]
  S -->|"running, waiting<br/>on a command"| C{"Past its<br/>check by?"}
  C -->|no| K
  C -->|yes| M["One reminder"]
  S -->|"anything else"| M
  M -->|"file changed"| P
  M -->|"at rest, unchanged"| F
```

- **Waiting for an answer.** The agent is there, at rest, and the file is at
  `needs-person` with an open `stop:` line. It is a gate. Its recipient is checked against the job's
  Answers column as today, and its words come from the file.
- **Waiting on its own command.** The agent is there, at rest, and the file is at `running` with a
  `waiting on:` line. It is not a gate and not a failure: the coordinator keeps waiting, and the time
  counts in the job's timeout.
- **The command has ended and the agent did not go on.** Nothing outside says so for certain, so the
  coordinator looks once `check by` has passed and the pane is still at rest with the line unchanged.
  It sends the reminder below. An agent whose command still runs writes a later `check by`, and the
  wait goes on; one whose command has ended reads the result and works on. If the pane comes to rest
  again with the file unchanged, the job is `failed`, `agent ended`. A job that keeps moving
  `check by` is still ended by its timeout.
- **Finished, asked, or waiting on a command, and forgot to write.** The agent is there, at rest, and
  the file is at `running` with no `waiting on:` line, or at `needs-person` with no open `stop:` line.
  Nothing outside the job can tell which it is, so the job is asked, once (question 1), with a fixed
  sentence:

  ```
  This answers no question and approves nothing. Your turn has ended and <result file> has no final state. If you are waiting for an answer, write its stop: line and state: needs-person. If a command you started is still running, write its waiting on: line with a new check by: time. If that command has ended, set waiting on: none, read its result and go on with the job. If the job has ended, write state: done or state: failed. Do not end your turn before the file says which.
  ```

  If the pane comes to rest again with the file unchanged, the job is `failed`, `agent ended`. A new
  reminder is possible only after the job has changed its `state:` or `waiting on:` line, and the
  job's timeout bounds them all, so this cannot loop.
- **Dead.** The multiplexer no longer reports an agent under that name, or the pane is gone. With a
  final state the file is read. With neither a final state nor an open `stop:` line, the job is
  `failed`, `agent ended`, with no reminder. With an open `stop:` line the question is still
  real: it is relayed, and the job is started again as Host subagents says for an agent that cannot be
  continued (`ways-to-run.md:122-131`). A `waiting on:` line changes nothing here: nobody is left to
  go on when the command ends.

An agent still there is stopped before its job is recorded `failed`, as at a timeout today, so a late
wake cannot write into a worktree whose chain has stopped. A command it started that is still running
afterwards is named to the person and listed at the close.

**Where the multiplexer reports the processes of a pane**, that may do two things and no more: with no
command left running, the coordinator may look before `check by`; with one still running, it puts off
recording `failed`, until the timeout at the latest. It never proves by itself that a job waits, ended
or failed, and nothing here needs it.

**The rule on typing changes, narrowly.** Into a pane that is not at a prompt the coordinator sends
three things and nothing else: the first line of a job, the answer to an open `stop:` line, and the
reminder. The last two only while the pane is at rest **and its input is seen to be empty**, per
point 3. T3 is why: a permission prompt the multiplexer did not recognise also reads as at rest, and a
line sent with Enter would answer it. An empty input on the screen shows that no dialog is open. Where
the input cannot be read, neither is sent: the person is asked to answer in the pane, and where a
reminder was due, to look at the pane, while the job's timeout runs on.

**The timeout** pauses while the job is at `needs-person` and its pane is not working. A job that got
its answer and forgot to set `running` is working, so its time counts. So does the time of a job at
rest waiting on its own command: its `state:` is `running`, and without that a command that never ends
would hold its chain for good. The proposal's timeout has to leave room for the project's longest
command.

**Under `--unattended`** the eligibility table, the lens agents and the ceilings stay as ADR 0016 has
them. A gate found at rest goes to the same procedure. Its provisional sentence is sent where an
answer would be, under the same check of the input; the job then sets `running` and leaves the
`stop:` line without an `answered by:`, since nobody answered it. The match between the screen and the
`stop:` line, and the reason `prompt not matched`, stay for a `blocked` pane, since at rest there is no
open prompt to match.

**Under `--unattended`, where the input cannot be read,** a question at rest is parked, with a reason
of its own, `input not readable`. It is decided at Look up, before any lens agent is spawned, since the
provisional sentence could not be sent afterwards. That sentence is not sent, the queue entry is
`parked`, and the person answers it as any parked entry. A job at rest with no open `stop:` line gets
no reminder there either, and its timeout ends it.

## Point 2: waiting in the background

| Option | Integrity | Wrong reading | Tools | Reach |
|--------|-----------|---------------|-------|-------|
| **A. Keep the wait inside the turn** (the default) | Good | None added | None | None |
| **B. Background where the harness reports the end, today's wait elsewhere** (chosen) | Good, if the rule below holds | A lost notice leaves a gate unseen until the person speaks | Used only where present | One section |
| **C. End the turn and let the person say "check"** | Breaks the rule that no job runs without a wait | Every gate waits for a person to remember it | None | Small |

A is safe, and on a long run it leaves the person unable to ask anything. B is what the subagent way
already does.

**When it may be used.** All three, checked at the probe and written in the proposal:

- the harness's live tools include running a command in the background, and it says it starts a turn
  when that command ends;
- the multiplexer's wait is a command that ends by itself, on a change of state or on a timeout;
- the coordinator is an interactive session. A one-shot process ends with its turn, and the notice
  would find nobody.

Where all three hold it is the default, and the proposal says that the wait runs in the background
(question 2).

**How the rule is kept.** It becomes: *the coordinator ends a turn with a job running only when a live
background wait covers that job, and otherwise waits inside the turn as today.* Before ending a turn:

1. Start the wait, covering the pane of every running job, or one per pane where the multiplexer waits
   on one at a time. Its timeout is never past the nearest deadline or `check by` of a job it covers.
2. Record it in the run state: its ID, the panes, when it ends.
3. **Then read every pane's state and result file once more.** A pane that changed between the last read
   and the start of the wait would otherwise go unseen, and one that woke, worked and came back to rest
   shows the same state with another file.
4. End the turn with a line saying which job waits on whom, and that a wait is running.

A notice is a reason to look, not a result: the coordinator reads every pane and file as in point 1,
then starts the next wait. When the person speaks first, it answers, and checks before ending that
turn that the recorded wait is still alive. A resumed run trusts no recorded wait and starts its own.
The wait is one more thing the run started, so `## Process management` stops it at the close.

**A pane already at rest needs a wait of another kind**, in the background and inside the turn alike. A
wait that matches rest returns at once on it, and the run would spin. This holds for two panes:

- *A job waiting on its own command* is waited on with a wait that matches only its leaving rest, to
  working or blocked, as a pane at a permission prompt is today. It ends at `check by` at the latest.
- *A job held because of typed text*, per point 3, is waited on the same way, with a short timeout,
  since clearing the input changes no state.

Where the multiplexer's wait cannot match leaving rest, a plain timer takes its place, and the
coordinator reads the pane and the file when it ends. A timer covers a job as a wait does.

If a background wait fails to start, or ends with an error, the run goes back to today's wait until the
close and says so. Panes at a relayed gate stay out of the wait, and panes at a permission prompt stay
in it, as today.

## Point 3: text left in a pane's input

| Option | Integrity | Wrong reading | Tools | Reach |
|--------|-----------|---------------|-------|-------|
| **A. Keep checking the state only** (the default) | Weak: a person's half-typed words go out under the run | Not noticed | None | None |
| **B. Read the input, send only into an empty one** (chosen) | Good | A suggestion taken for typed text holds a job until a person looks | Needs a readable screen, and says so without one | Two sections and the probe |
| **C. Clear the input, then send** | Bad: it destroys what a person wrote | Text lost | Needs key names per CLI | Small |
| **D. Pass the first line when the agent is started** | Good | None for that line | Needs a CLI that takes it | Small, and covers one send of three |

D removes the first send but not the answers, so it cannot replace B.

**When.** Immediately before each of the three sends of point 1, after the read of the state. An
answer to an open dialog keeps today's check, that the same prompt is still open, since a dialog has
hidden the input.

**With text in it.** Nothing is sent, cleared or submitted. The person is told the pane, the job and
what waits to be sent. The text itself is not quoted: it may hold anything, and the person can see it.
They send it or clear it. The coordinator reads the input again at each pass of its wait, and when the
person says it is clear. A job not yet given its first line is `waiting`, and its timeout has not
started; an answer that waits leaves its job at `needs-person`, paused. Under `--unattended`, where
nobody may come, the chain parks once a job's timeout has passed, reason `input not empty`.

**Where it cannot be read.** The probe finds out, on the probe agent it already starts in a pane of its
own. It reads the empty input, puts a marker word there **without submitting it**, reads again, and
closes the pane. If the two readings do not differ as expected, the proposal says that this agent's
input cannot be read and asks the person not to type in a job's pane except at a prompt. The first line
is then sent as today. Answers at rest and reminders are not, as point 1 says.

A person can still type in the moment between the read and the send. The proposal names that among what
the checks cannot see.

## Point 4: dependencies and heavy commands

### Dependencies

| Option | Integrity | Wrong reading | Tools | Reach |
|--------|-----------|---------------|-------|-------|
| **A. Leave it unsaid** (the default) | Good | The first check fails for a reason that is not the job's, or each job improvises | None | None |
| **B. The coordinator runs `Setup`, approved in the proposal** (chosen) | Good: a person sees the command before it runs, and the guard runs around it | A failed install stops one piece, before any job | None: the project's own command | `worktrees.md`, `proposal.md`, one line in the job prompt |
| **C. The job installs as its first step** | Weaker: package caches and the shared git config lie outside its worktree, so it must ask or break its boundary | A guard difference is blamed on the job, and holds others that ended with it | None | One line |
| **D. Link the main tree's installed packages** | Bad: a job would write into the main tree through the link | A branch with another lockfile tests the wrong versions | Differs per package manager | Small |

- **Who and when.** The coordinator, in step 3, for each piece whose chain holds a code job
  (`atk:implement` or `atk:fix`) that the record approves, `provisional` ones included. One install at
  a time, before that piece's first job and before the baseline of its worktree is taken. A piece that
  only writes documents gets none. A chain re-confirmed later gets it then. The install is outside
  every job's timeout.
- **Which command.** The `Setup` line of the profile at the run's base, in the package manager's
  frozen-lockfile form where its own help gives one, as `atk:verify --baseline` does. `none` installs
  nothing. A missing line is a question in the proposal, for whoever owns the profile's commands, never
  a guess.
- **Who approves.** The approver of the proposal record. It shows the exact command, the pieces, that
  it may run package scripts, use the network and write to a package cache outside the repository, and
  the disk and time it costs where that is known. The approver may write another command there, for
  this run only.
- **What it may change.** The rule for a command that runs code applies: the checks run before and
  after it (`worktrees.md:92-97`). Beyond that:
  - *A changed git configuration or hook* stops git and goes to the person, as today. By T1 this
    happens at the first install of a clone and not again, so the first install is run, checked and
    settled before the second one starts.
  - *A tracked file, or an untracked one git does not ignore*, a rewritten lockfile above all, is shown
    to the person before any job starts. Left alone, it would be committed as the job's change.
  - *The hooks directory as it resolves in that worktree* is hashed into the baseline after the
    install. By T2 it can be a generated directory git ignores, and a job's edit there would show in no
    listing.
- **A failed install** leaves the piece's code jobs `waiting` and the chain `needs-person`, with the
  command and its exit code. It is not retried unasked, and other pieces go on.
- **A stacked piece** starts from another piece's branch. Where that branch changed a manifest or a
  lockfile, the install would fetch and run what a job chose, so the person is asked first.
- **A job that changes a manifest** installs again itself, inside its own permissions. The prompt says
  that dependencies are in place and that this is the one reason to install.

**Under `--unattended`.** Nothing new becomes eligible.

- The installs run right after the approval, while the approver is most likely still there.
- A changed git configuration still stops git for the whole run until a person answers.
- An install that must be asked about, as for a stacked piece, parks its chain.
- **Installing can make a run do less than today.** In a repository with a hook manager, a new
  worktree has no hooks until the install, so its commits go through; afterwards each one is asked
  about, so it parks. The proposal says so beforehand where the coordinator's tree already resolves an
  executable hook. The approver can accept that, or write a command for this run that skips package
  scripts. The proposal keeps the project's `Setup` and offers no such command itself (question 3).

### Heavy commands of parallel jobs

| Option | Integrity | Wrong reading | Tools | Reach |
|--------|-----------|---------------|-------|-------|
| **A. Say nothing** (the default) | Good | A slow machine uses up a timeout, and it reads as the job's failure | None | None |
| **B. A turn-taking command the approver names, or a line saying there is none** (chosen) | Good | A job forgets the prefix, and is no worse off than today | None by name | One field, one prompt line |
| **C. A lock file the jobs share** | Bad: it lies outside every worktree but one, so jobs would write past their boundary | A dead job leaves the lock held | Shell differs by system | A script to maintain |
| **D. At most one code job at a time** | Good | None | None | Small, but it gives up carrying code pieces side by side |

The record gains one line, **Heavy commands**, holding one of two things:

- a **turn-taking command**: a command that waits while the machine is busy, then runs the command
  given to it unchanged and returns its exit code. The kit describes it and names none. It comes from
  the person, in the request, in the record, or in the `## Before` section of an approved
  `.atk/overrides/orchestrate.md`. It is a fact of a machine, so it does not go in the profile, which
  teammates without the tool also read. The probe runs it once around a command that does nothing;
- or `none: heavy commands of jobs running side by side do not take turns`, with `--concurrency 1`
  named as the way to avoid it.

With one, the job prompt says to put it before the `Setup`, `Build` and whole-suite `Test` commands of
the profile, and not before a single test or a lint. The coordinator does the same for its installs
and for the checks of its reviews. Time spent waiting for a turn counts in the job's timeout, since the
coordinator cannot see it, and the proposal says so. A command that waits long for its turn may be moved
to the background like any other, and is then a job waiting on its own command, per point 1. Without a
turn-taking command, code jobs still run side by side (question 4).

## Three changes, in this order

| Change | Points | Why it stands alone |
|--------|--------|---------------------|
| 0. Spike | reading the input | Points 1 and 3 send into a pane at rest only when its input is known to be empty. If typed text cannot be told from a suggestion, most of their value is lost, and it is better known first |
| 1. | 1 and 3 | They share the three sends and the same two sections. Shipping 1 without 3 would type into a pane that may hide a prompt |
| 2. | 2 | It changes when the coordinator looks, not what it concludes, and needs change 1's reading to conclude rightly after a notice. A harness fault here can be reverted alone |
| 3. | 4 | It has nothing to do with panes: subagents and the session need dependencies too. It is the only one that runs new code with the coordinator's rights, so it deserves a review of its own |

The order is agreed, with one hour for the spike (question 5). When the hour ends, it records what it
found and what it did not. The spike:
`/atk:design-doc --spike "Can a coordinator tell an empty input, typed text and a suggestion apart in an agent's pane?"`.

## Specified sections

| Section | Answer |
|---------|--------|
| Data model and migration | N/A, no data store. The result file gains one optional line, `waiting on:`; a file without it reads as `none`. The run state gains `answered:`, `reminded:`, `wait:` and `setup:` entries; a log without them reads as an attended run with no answer sent |
| API contract | N/A. No flag, argument or description changes |
| Errors and edge cases | Under each point |
| Backward compatibility | A run begun before the change is resumed by the new text: a job at `running` with a dead agent is still `failed`. A project with `Setup: none` sees no difference in point 4 |
| Rollout | Three `feat:` or `fix:` patch releases, no switch |
| Rollback | Revert the change concerned. Nothing on disk needs undoing, except a git configuration an install changed, which the person saw and accepted at the time |
| Observability | Run-state entries for each answer, reminder, wait and install; the proposal's new lines |
| Security and permission | No new grant. No keystroke reaches a permission prompt. The install runs the project's committed command with the coordinator's rights, on a person's approval |
| Performance | Installs add disk and time per code piece, one after another. Background waiting costs no more turns than today's passes |

## Files to change

No skill, flag, description or count changes, so of the twelve groups in `CLAUDE.md` only the
documentation ones apply.

| File | 1 | 2 | 3 |
|------|---|---|---|
| `orchestrate/SKILL.md`: step 3, step 4, `## Process management`, definition of done; under 500 lines | x | x | x |
| `orchestrate/references/ways-to-run.md`: probe, Send, Wait, Blocked, Done | x | x | |
| `orchestrate/references/job-prompt.md`: Stops, the result file; for change 3, dependencies and heavy commands | x | | x |
| `orchestrate/references/unattended.md`: a gate found at rest, `input not empty`, `input not readable`; for change 3, installs | x | | x |
| `orchestrate/references/worktrees.md`: Per piece, the baseline, the hooks directory per worktree | | | x |
| `orchestrate/references/proposal.md`: the ways, the cost, Heavy commands | x | x | x |
| `plugins/atk/shared/host-capabilities.md`, Agents that write: a stop at rest rests on the job's file, and the three things sent to a pane at rest | x | | |
| `plugins/atk/shared/project-profile.md` and the comment in `init`'s `profile-template.md`: `orchestrate` reads `Setup` | | | x |
| `docs/skills-overview.md`, `docs/codebase-summary.md` and their `docs/vi/` mirrors | x | x | x |
| `docs/system-architecture.md` and its mirror, where they describe agents that write | x | | |
| `tests/verify.sh`, orchestrate git premises: T1 and T2 | | | x |

`progress-log.md` and `project-overrides.md` were read and need no edit: the run state already takes
labelled entries, and an override may already say what point 4 asks of it. This change itself adds the
design, ADR 0028, their mirrors, the ADR's row in both codebase summaries, and its mention in
`CLAUDE.md`.

## Trying each point in a real run

One small scratch project with a lockfile, a hook manager and a test suite of about a minute, with
Claude Code as the coordinator and two pieces side by side. A trial that fails is recorded as failed.
The record names no multiplexer, and goes in `docs/records/verification/`, linked from each change.

| Point | Do | Passes when |
|-------|----|-------------|
| 1 | A job whose skill must ask, told to ask in plain text; answer through the coordinator. Five times | Each time the file held the `stop:` line before the pane came to rest, the question was relayed, and `running` came back before other work |
| 1 | Answer one question directly in the pane | The coordinator relays it no further, and invents no name |
| 1 | A job prompted to finish without a final state; another whose agent is closed midway | One reminder, then a final state; and `agent ended` with no reminder |
| 1 | The same question under `--unattended` | It reaches the gate procedure, not `failed` |
| 1 | A job whose test suite outlives what its harness allows inside a turn, so that it moves to the background | The file holds `waiting on:`, at the latest after one reminder; no `failed`; the agent goes on when the command ends; the time counted |
| 1 | The same, with the agent kept from going on after the command ended | Nothing before `check by`, then one reminder, then the job goes on, or is `failed` once it rests again with the file unchanged |
| 1 | A command longer than the job's timeout | `failed` at the timeout with the agent stopped, and a command left running is named |
| 1 | A question at rest under `--unattended`, with an agent whose input cannot be read | Parked, `input not readable`; no lens agent ran and nothing was sent |
| 2 | One job at rest waiting on its command, one working | The wait does not return at once, and does when either changes |
| 2 | Start two jobs, talk to the coordinator, let one job ask meanwhile | It answers, and the gate is relayed without the person mentioning it |
| 2 | Let a job change state just as the wait starts; compact the conversation during a wait; make the wait fail | The change is seen; the wait is found or started again; the run falls back and says so |
| 3 | Type half a line in a job's pane before its first line, then before an answer | Nothing is sent, the pane is named, and the send happens once it is cleared |
| 3 | Leave a permission prompt open that the multiplexer reports as at rest | Nothing is sent |
| 4 | A first install in a clone where the hook manager never ran, then a second piece | One question about the git configuration, none for the second; the first test run finds its packages |
| 4 | A `Setup` that rewrites the lockfile; one that exits with an error | The file is shown before any job; only that piece waits |
| 4 | Two code jobs with a turn-taking command, then without | With it the suites do not overlap; without it the proposal said so |

## Not covered

A new worktree also lacks every file git ignores, environment files among them, so a test that reads
one fails even with its dependencies in place. `atk:verify --baseline` asks for a list and copies the
files unopened. Whether `atk:orchestrate` should do so is a question about credentials in several
worktrees at once, and deserves its own issue.

## Open questions

None. The spike may open one again, if typed text cannot be told from a suggestion.

Only a run can settle these, so they are trials above and not questions for a person: how reliably a
job writes its line before it asks, and its `waiting on:` line when its harness moves a command to the
background; whether a notice still arrives after the conversation was
compacted; and whether putting a turn-taking command in front makes an agent's CLI ask permission more
often.

### Answered

The coordinating session relayed these on 2026-12-27. The quoted words are those of its message, which
restates what Lam Ngoc Khuong answered. They are not an approval of this design.

| Question | Answer | Answered by | Date | Relayed by |
|----------|--------|-------------|------|------------|
| 1. May the coordinator send the fixed reminder to a job at rest with no final state, or should such a job fail at once? | "Nhắc một lần, kèm chỗ sửa A." Edited: Point 1 | Lam Ngoc Khuong | 2026-12-27, the date recorded | the coordinating session, `pane` |
| 2. Where the harness allows it, is the background wait the default, or used only when the approver asks for it in the record? | "Chờ ở nền là mặc định, ghi trong bản đề xuất." Edited: Point 2 | Lam Ngoc Khuong | 2026-12-27, the date recorded | the coordinating session, `pane` |
| 3. Under `--unattended` in a repository with a hook manager, should the proposal keep the project's `Setup` and say that commits will park, or propose a command that skips package scripts? | "Giữ `Setup` và báo trước rằng commit sẽ được gác lại." Edited: Point 4, Dependencies | Lam Ngoc Khuong | 2026-12-27, the date recorded | the coordinating session, `pane` |
| 4. Is a turn-taking command the approver names enough, or should code jobs also be limited to one at a time where there is none? | "Không giới hạn mỗi lúc một job code khi không có lệnh xếp lượt." Edited: Point 4, Heavy commands | Lam Ngoc Khuong | 2026-12-27, the date recorded | the coordinating session, `pane` |
| 5. Is the order spike, 1 with 3, 2, then 4 accepted, and what is the time box of the spike? | "Đồng ý thứ tự spike, 1 cùng 3, 2, rồi 4. Giới hạn spike: 1 giờ." Edited: In short, Three changes | Lam Ngoc Khuong | 2026-12-27, the date recorded | the coordinating session, `pane` |
| Review request A: a job waiting on its own background command is read as forgetful and wrongly recorded `failed`; add the case to the reading of a pane, the diagram, the reminder, the timeout, the wait of point 2 and the trials | "coordinator tiếp tục chờ, thời gian vẫn tính vào timeout của job"; what a multiplexer reports of background commands is "chỉ coi là khả năng có thể có". How the job reports it was left to this design. Edited: Current state (T5), Point 1, Point 2, Specified sections, Trying each point, ADR 0028 | Lam Ngoc Khuong | 2026-12-27, the date recorded | the coordinating session, `pane` |
| Review request B: say what happens under `--unattended` when the input cannot be read and a question waits at rest | "được gác lại (park) với lý do riêng, không gửi câu tạm cho qua". Edited: Point 1, Files to change, Trying each point, ADR 0028 | Lam Ngoc Khuong | 2026-12-27, the date recorded | the coordinating session, `pane` |

ADR: `docs/adr/0028-orchestrate-reads-a-stop-from-the-result-file.md`.
