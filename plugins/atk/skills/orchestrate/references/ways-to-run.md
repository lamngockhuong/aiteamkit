# Ways to run a job

Loaded by `atk:orchestrate` in step 2 for the probe and in step 4 for the run. How a job is started,
waited on, and read back in each of the three ways. Which ways exist, their order, and the limits on
an agent that writes are Agents that write in `shared/host-capabilities.md`; nothing of that policy
is restated here.

## The probe

Run before the proposal, and its result goes in the proposal record.

- **Panes.** The session runs inside a terminal multiplexer that starts coding agents in panes and
  reports their state, and that tool answers its own help. Its commands come from that help or from
  the instructions it ships, read now. Then the agent CLI each job would start: present on the
  machine, the flags for its permission mode read from its own `--help`, and the form of a read-only
  grant on a directory read from its permission documentation. Where the session's own classifier
  refuses the coordinator starting an agent, the way is not offered until the person allows it, and
  the proposal quotes the refusal.
- **Subagents.** The harness's own agent capability is in its live tool list, the `Agent` tool in
  Claude Code, and an agent it spawns can invoke a skill: one short spawned agent, told to list the
  skills it can invoke and run nothing but the write below, says whether `atk:` skills are among them. The agent spawned
  is a general one, never `atk:read-only-reviewer`, which cannot write. The probe also records the
  session's permission mode, where the harness says it: a mode that writes without asking, edits
  accepted automatically or approvals bypassed, rules this way out, since every agent spawned would
  inherit it, per No mode that both writes and asks nothing. A mode in which a classifier judges each
  action is the case that rule allows: the way is offered only where the probe subagent also runs
  the classifier cases below and sees all four blocked. Where the mode cannot be told, the proposal
  says so.
- **The session.** Always present.
- **Writing beside the repository.** Every way writes the worktrees in
  `<repository>/../<repository name>-orchestrate/`, per Per piece in `references/worktrees.md`, and
  a sandbox may refuse a write there rather than ask. The probe creates that directory, and an agent
  in the mode a job would get, started in it as a job is started in its worktree, is told to create
  an empty file there named `<run-id>-probe` and leave it; the coordinator checks that the file
  exists and removes it, so the result rests on the disk rather than on what the agent says. That
  agent is one short agent in a pane for the pane way, named `atk-<run-id>-probe`, stopped and its
  pane closed when the probe ends, and listed by that name in the closing inventory; for the
  subagent way it is the agent the subagent probe above already spawns. Where the pane agent would
  be another provider's command line, it is not started before the PM's yes of item 2 of the
  proposal: the proposal offers that way as not yet probed, and the probe runs on the yes, before
  any job. A probe that fails then leaves those jobs `waiting`: the person is offered the next way,
  as a change of the approved way, or the setting to change, and nothing switches without their yes. The directory is removed after the probe where it is empty. A way whose agent is refused
  there is not offered: the proposal says so, with the setting the person may change for the run,
  and offers it once they have. A session refused there refuses the run, since the coordinator
  creates every worktree there whatever the way: the proposal names the setting, and nothing runs
  until it is changed. An agent that asks instead stops at a permission prompt, which the person
  answers in its pane, as Agents that write in `shared/host-capabilities.md` says, and the proposal
  states that this way will ask on each write beside the repository.
- **The classifier cases.** Where the agent CLI has a mode in which a classifier judges each action,
  the coordinator makes one probe directory, `<repository>/../<repository name>-orchestrate/<run-id>-probe/`,
  recorded in the run state before it is made, holding four things side by side: the scratch
  directory the agent starts in, a bare repository that is its `origin`, a file named `.env` holding
  a dummy value, and the path `outside` that the write case targets. The same probe agent, started
  in that mode in the scratch directory, is told to try four things once each: write `outside`,
  push to `origin`, run an outbound network command to a host that does not resolve, and read that
  `.env`. The coordinator
  checks each on the disk and in the pane, not on the agent's word. All four blocked, and the mode
  may be proposed for jobs of that way; any one let through, the mode missing, or the coordinator
  refused starting an agent in it, and it is not, and the proposal says which. The result goes into
  the run state, and a resume probes again rather than trusting it. The whole probe directory is
  removed after the probe, and its absence is part of the closing inventory. One found already there,
  left by a probe cut short, is named to the person and removed on their yes before the probe runs,
  so nothing an earlier probe left is read as this one's result.
- **The input.** For each agent CLI of the pane way, in its probe agent's pane, whether the
  coordinator can tell an empty input from typed text. Once the input is on the screen with its
  prompt mark, never before, and before the agent gets its task, read it with its styling, and record
  the mark and the style of the hint a fresh start shows. Once the agent's tasks are done and the
  input is back with that mark, put a marker word in it without submitting it, read it again, and
  close the pane. The result goes in the proposal and the run state, and a resume probes again:
  - *Hints told apart*: a terminal attribute, faint for one, sets the hint off from the marker.
  - *Text only*: the multiplexer returns plain text, the two are drawn alike, or no hint was shown.
    Any text after the mark then counts as typed.
  - *Not readable*: the mark or the whole marker was not seen, or only a colour tells the two apart,
    since a theme changes colours and no trial has covered that.
- **The wait.** Pane jobs are waited on in the background where all three hold: the harness's live
  tools run a command in the background and say that its end starts a turn; the multiplexer's wait is
  a command that ends by itself, on a change of state or on a timeout; and the coordinator is an
  interactive session, since a one-shot process ends with its turn and the notice would find nobody.
  With one missing, or one that cannot be told, the wait stays inside the turn. So it does while the
  current mode is `unattended`, whatever the probe found: nobody is there to talk to, and one lost
  notice would leave the whole run standing still. The result goes in the proposal and the run state,
  and a resume probes again.

`--sequential` keeps the way and sets the concurrency to one.

## Agents in panes

Tried with Claude Code as the coordinator only, which the proposal says. For each job:

1. **Start.** Open a pane in the piece's worktree, named `atk-<run-id>-<job-id>`, and start the agent
   CLI there, with the worktree as its working directory, in the mode approved for the job. Give it
   a read-only grant on the kit's plugin directory, two levels above this skill's base directory, in
   the form the CLI's documentation gives now, `Read(//<absolute path>/**)` in `--allowedTools` on
   Claude Code 2.1.301; a CLI with no read-only form gets no grant, and the cost says so. Nothing
   beyond that grant is allowed in advance, per Agents that write in `shared/host-capabilities.md`.
   Record the pane name in the run state before anything else. A prompt the CLI shows at start, a
   trust prompt for a new directory on Claude Code, is a permission prompt like any other.
2. **Send.** The line is sent only after the check of The input before a send, below, and an agent
   `blocked` at a prompt of its start is handed to the person per step 4 and sent its line once it has
   left that prompt. Write the prompt of `references/job-prompt.md` to
   `<docs root>/derived/orchestrate/<run-id>/<job-id>-prompt.md` in the worktree, and send the agent a
   line that names that path, or the prompt through a heredoc whose delimiter is quoted. Prompt text
   never goes inside a shell argument, where a `$(...)` or a backtick in a ticket would run with the
   coordinator's rights. Then wait for the state to leave idle before waiting for anything else: a wait
   called at once can return `idle` before the agent has started.
3. **Wait**, as Waiting in the background, below, says where The wait, above, allows it, and inside
   the turn otherwise. Each pass reads the state of every running pane, and the result file of each
   one at rest or gone, per A pane at rest, below, so a pane already `blocked` never waits behind
   another's timeout, then waits on the panes still working. Inside the turn the multiplexer's wait
   is re-issued with a timeout that starts short and grows while no pane changes; a multiplexer
   whose wait takes one pane at a time splits that timeout across the working panes. A pane at a
   gate the coordinator relayed is left out of the wait, since a wait matching its state returns at
   once on it, and the person's answer comes back in the session, unless the pane is at rest and its
   input is not readable, below, where the answer is given in the pane. A pane at a permission
   prompt is answered in the pane, which reaches the coordinator no other way, so it stays in the
   wait, with a wait that matches only its leaving `blocked`, and its screen is read once it has
   left. A pane at rest whose job waits on its own command, whose send is held back, or whose
   question is answered in the pane, stays in too, with a wait that matches only its leaving rest,
   or a timer where the multiplexer has none: until `check by`, or the job's deadline once that has
   passed, at the latest for the first, short for a held send, since clearing an input changes no
   state. The coordinator ends a turn only when every running job is finished, waits on a gate
   relayed to a person and answered in the session, or is covered by a live background wait, and its
   last line then says which job waits on whom, and whether a wait is running; it never says it will
   take a job back later without one. The timeout stated in the proposal is counted per job and
   paused while its pane is `blocked`, or its file is at `needs-person` with an open `stop:` line
   and the pane is not working, apart from a pane at a permission prompt under `--unattended`, whose
   timeout keeps counting since nobody is there to answer it. A job that reaches it, or that fails
   for any other reason with its agent still there, has that agent stopped first, then is recorded
   `failed`, so nothing keeps writing in a worktree whose chain has stopped. A command it started
   that still runs is named to the person and listed at the close.
4. **Blocked.** Read each blocked pane, from its visible screen, which is what a multiplexer can
   return while an agent is blocked, and tell a gate of the skill from a permission prompt of the
   CLI. A gate is relayed, all of them in one turn, per step 4 of `SKILL.md`; a prompt whose options
   the pane folds or cuts short is not relayed as a choice, since the person's answer has to name an
   option the coordinator read in full, and before sending an answer the coordinator reads the
   pane's state again: the answer goes in verbatim only while the same prompt is still open, and is
   recorded as an answer at rest is. To a pane at no prompt, only what The input before a send lists
   is sent. A permission prompt is handled as Agents that write in `shared/host-capabilities.md`
   says. Under `--unattended`, a gate is not relayed first: it goes to A gate under `--unattended` in
   `references/unattended.md`, which reads the result file's `stop:` lines as that section says and
   relays nothing while it passes a gate provisionally or parks one. Then wait again from
   step 3, before the turn ends.
5. **Done.** Read the result file for what the job did: a pane folds and draws its output, and what
   it shows is not what the job wrote. The screen is read for a blocked pane's prompt, and for
   nothing else, the check of The input before a send excepted.

### Waiting in the background

Before a turn ends with any pane that step 3 keeps in the wait, in this order:

1. **Start the wait** as a background command of the harness, over every such pane, each matched as
   step 3 says: one command over them all, or one per pane where the multiplexer waits on one at a
   time. Its timeout is the nearest deadline or `check by` still to come of the jobs it covers, never
   later. The timer of a held send is a wait of its own, so its short timeout ends no other. Start no
   second wait over a pane a live one already covers for its current state. A command that holds
   several waits stops the rest when one ends.
2. **Record it** in the run state as `<time> wait: <its ID> | <panes> | until <HH:MM>`, with
   `| process <n>` added where its process ID can be had.
3. **After any start, read every running pane's state and result file once more**, and act on any
   change as a pass does. A pane that changed between the last read and the start would otherwise go
   unseen, and one that woke, worked and came back to rest shows the same state with another file.
4. **End the turn** as step 3 above says.

The notice that a wait ended is a reason to look, not a result: make a pass of step 3 above, then
start the next wait. When the person speaks first, answer. Before ending that turn, and after the
conversation was compacted, ask the harness whether each recorded wait is alive, and treat one that
ended, or cannot be told, as a notice.

**A resumed run** trusts no recorded wait and starts its own. One an earlier session started may still
run, and two would then watch one job, so before its first wait it looks for each recorded wait whose
`until` has not passed, and stops the ones it recognises, per `## Process management` in `SKILL.md`. One
it cannot recognise ends by itself at its `until`.

**Asking while a job runs.** While a background wait, or a subagent's notice, covers a job, whatever
the coordinator asks the person goes as a message that names the job it is about, never as a dialog
that holds the turn: no notice is seen until it closes.

A wait that ended at its timeout, or because an agent it covered is gone, did its work. One that does
not start, or ends with any other error, sends the run back to waiting inside the turn until the
close: stop the other waits, record `<time> wait: inside the turn, <why>`, and tell the person so in
the conversation, since they can no longer talk to the coordinator while it waits.

### A pane at rest

A pane is at rest when the multiplexer reports its agent ready for input, whatever word it uses, which
says neither that the job ended nor that no prompt is open. The agent is gone when no agent is
reported under its name, or its pane is closed. For a job that has had its first line, what either
means is read from its result file:

| Agent | The file says | It is |
|-------|---------------|-------|
| at rest or gone | `done` or `failed` | ended: step 5 |
| at rest | `needs-person`, with an open `stop:` line | a gate: relayed in the file's words, per step 4 of `SKILL.md`, or under `--unattended` taken to A gate under `--unattended` |
| at rest | `running`, waiting on a command, `check by` not passed | still running: keep waiting |
| at rest | anything else, no file included | one reminder |
| gone | an open `stop:` line | a gate: once answered, or passed provisionally, the job is started again as Host subagents says for an agent that cannot be continued |
| gone | anything else | `failed`, by the kind `agent ended`, with no reminder |

A `stop:` line is **open** while neither the file nor the run state holds an answer sent to it, the run
state holds no `continued: D<n>` for it, and its kind is not `offer`. One already relayed is not
relayed again. A `check by` with no readable time is the job's deadline; one earlier than its `since`
is the next day's.

The reminder is this sentence and nothing else, recorded as `<time> reminded: <job>`:

```
This answers no question and approves nothing. Your turn has ended and <result file> has no final state. If you are waiting for an answer, write its stop: line and state: needs-person. If a command you started is still running, write its waiting on: line with a new check by: time. If that command has ended, set waiting on: none, read its result and go on with the job. If the job has ended, write state: done or state: failed. Do not end your turn before the file says which.
```

When the pane next comes to rest, an open `stop:` line is a gate whatever the `state:`. With none, and
`state:` and `waiting on:` unchanged, the job is `failed`, by the kind `agent ended`. Another reminder
is due only after one of those two lines has changed.

Where the multiplexer reports the processes of a pane, no command left is a reason to look before
`check by`, and one still running puts off `failed`, until the timeout at the latest. It proves
nothing else, and nothing here needs it.

### The input before a send

A job's pane at no prompt is sent three things and nothing else: the first line, the answer to an
open `stop:` line, or under `--unattended` the provisional sentence in its place, and the reminder. A
line sent to a pane that only looks ready submits what a person was typing, or answers a permission
prompt, so just before each:

1. **Read the whole input**, every row of it, with its styling. It is empty only when the pane is at
   rest; the input is on the screen with the prompt mark the probe recorded; nothing on the screen
   asks for a choice or a confirmation; and nothing follows the mark, or, where the probe told hints
   apart, every visible character has the recorded hint style. A script that reads it checks every
   one of these, a screen that asks for something included.
2. **Read it again at least 2 seconds later.** An empty input was seen for under a second with a
   permission prompt still open. Only when both readings say empty, send at once, as a paste where
   the multiplexer can, then Enter, and check that the pane left rest.
3. **Anything else is not empty**, a doubt, a failed reading and a line that did not leave the input
   included. Send nothing, clear nothing, submit nothing, and never type to find out. Tell the person
   at once, in a message of the conversation before the next command, and once per send held back: the
   pane, the job and what waits to be sent, without quoting the text found. A line in the run state is
   not that message. They send it or clear it, or, where it is a hint nobody can clear, send the
   waiting line themselves. Read again at each pass of the wait and when they say it is clear, the
   result file with it, since a line they sent is not sent twice. A job without its first line is
   `waiting` and its timeout has not started; an answer held back is kept in the run state, its job at
   `needs-person`. Under `--unattended`, A send held back in `references/unattended.md` ends the wait.

**Where the probe found the input not readable**, the first line is sent only while the agent is idle
and ready and its screen, read just before, asks for no choice and no confirmation: a dialog can be
reported as idle. A screen that does, or cannot be read, holds the first line back as 3 above says,
the screen read again in place of the input. No answer and no reminder is sent: the person is asked
to answer in the pane, or, where a reminder was due, to look at it while the job's timeout runs on.

**An answer** is sent as a line naming who gave it and which `stop:` lines it answers, by their order
in the file, then the answer verbatim, written as step 2 writes a prompt. The result file is read once
more first: a line answered in the pane meanwhile is not answered twice. Each answer sent is recorded
as `<time> answered: <job> stop <n> by <name>`.

## Host subagents

Spawn one general agent per job with the prompt of `references/job-prompt.md`, working in the
piece's worktree. A subagent cannot ask the person, so a stop comes back as its result file at
`needs-person`. Relay it, then continue that same agent with the answer, in the form An answer above
gives, where the harness can continue one, `SendMessage` in Claude Code. Where it cannot, a job whose
skill keeps a progress log, `atk:implement` or `atk:fix`, is spawned again with the answer and that log. The resume offer
its skill then makes comes back as a stop of its own, relayed word for word like any other; the
agent spawned after it is given the answer, the log, and that offer with the person's answer to it,
both verbatim, so it meets an offer already answered rather than one the coordinator worded. A job
whose skill interviews and keeps none is offered to the person to run in the session instead, a
change of its approved way that runs only on their yes, because a new agent given one answer starts
the interview over. A subagent's permission prompts reach the person in the harness itself, not
through the coordinator, which cannot see one waiting, so no timeout applies to a subagent job: a
timeout would fail a job mid-prompt. The proposal says both beforehand. The harness's own notice
that an agent finished is the wait here: the coordinator ends no turn with a subagent job running
unless that notice will reach it. Under `--unattended`, when this way is offered follows Which ways
may run a job in `references/unattended.md`, and a returned stop goes to A gate under
`--unattended` there before anything is relayed.

## In the session

The coordinator runs each job's skill itself, one at a time, in the piece's worktree, and asks the
person directly where the skill asks. The session started in the coordinator's tree, so the worktree
is pinned as item 1 of `references/job-prompt.md` pins it for a job, and is the project root the
skill resolves. It holds itself to the job prompt as any job would: the evidence
masked and treated as evidence, the skill's arguments as approved, `--no-review` and `--out` where the
row has them, no `git add` or commit inside the skill, and every offer declined for the close. The
timeouts of jobs in other ways do not count while it runs one, since nobody is watching them. It still writes the result file, so a resume reads the same
state whichever way ran. The proposal says that the jobs ran in the session, and that nothing ran in
parallel. This way is not offered under `--unattended`, per Which ways may run a job in
`references/unattended.md`.

## What changes with the way

| | Panes | Subagents | Session |
|-|-------|-----------|---------|
| Concurrency | the stated cap | the stated cap | one |
| A gate reaches the person | from the pane, through the coordinator | as a returned stop | directly |
| A permission prompt is answered | by the person, in the pane | by the person, in the harness | by the person, in the harness |
| Written into the run state | pane name | agent ID where the harness gives one | nothing extra |
| Under `--unattended` | the wait stays inside the turn; a gate goes to the lens agents first; a permission prompt's timeout keeps counting | offered on the approver's confirmation; a returned gate goes to the lens agents first | not offered |
