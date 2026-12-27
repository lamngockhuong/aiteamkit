---
title: "ADR 0028: atk:orchestrate reads a job's stop from its result file, sends only into an empty input, and installs dependencies itself"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Approved by Lam Ngoc Khuong on 2026-12-27, by instruction to the agent.

# ADR 0028: atk:orchestrate reads a job's stop from its result file, sends only into an empty input, and installs dependencies itself

Design: `docs/records/design/261227-0555-274-orchestrate-pane-job-gaps.md`. It adds to ADR 0003 and
ADR 0016 and replaces neither.

## Context

`atk:orchestrate` runs jobs as agents in terminal panes and judges them largely by the state the
multiplexer reports. That state does not say enough:

- an agent that asked a question in plain text looks like one that finished, so its question can be
  recorded as a failure, under `--unattended` too;
- so does an agent whose long command its harness moved to the background, and which will go on by
  itself when that command ends, as seen on 2026-12-27 outside this skill;
- a pane that looks ready can hold a line a person was typing, or a prompt that was not recognised;
- while it waits, the coordinator holds the turn, and the person cannot talk to it;
- a new worktree has no dependencies, and nothing says who installs them.

The gaps come from reading the skill, in issue #274. None was reproduced in a run of the skill.

## Decision

- **The file says why a job stopped.** On every run a job writes its `stop:` line and
  `state: needs-person` before it asks, and `state: running` as its first act after the answer. An
  agent at rest with an unanswered `stop:` line is a gate. One waiting on a command of its own says so
  in a `waiting on:` line with the time to check by: the coordinator keeps waiting, and the time counts
  in the job's timeout. One at rest with neither, or past that time, gets one fixed reminder, then fails
  if its file does not change. `agent ended` without a reminder is for an agent that is gone.
- **Nothing is sent into an input that is not empty.** The coordinator reads the input before each
  send. With text in it, it sends nothing, clears nothing and names the pane. Where the input cannot be
  read, answers and reminders are not sent to a pane at rest, and the proposal says so; under
  `--unattended` a question there is parked, reason `input not readable`, with no provisional sentence.
- **The wait runs in the background by default** where the harness reports a command's end, and the
  proposal says so. A turn ends with a job running only while a live wait covers it. A pane already at
  rest is waited on until it leaves rest, never until it reaches it. Elsewhere the wait stays inside the
  turn.
- **The coordinator installs dependencies**, with the profile's `Setup` command, before a piece's first
  code job, on the approval of the proposal that shows it, with the existing checks run before and
  after. Heavy commands take turns only through a command the approver names. The kit names none, and
  the proposal says when there is none; code jobs then still run side by side.

## Consequences

- A question in plain text reaches its person, and the answer has a way back to the job.
- The rule against typing into a pane that is not at a prompt gains two narrow exceptions: an answer to
  an unanswered `stop:` line, and the reminder.
- A suggestion an agent shows in its own input may be taken for typed text and hold a job until a
  person looks. A spike measures this first.
- A job whose command ended without waking its agent is noticed at the time it gave, not at once.
- Installs cost disk and time per code piece. The first one in a clone may change the git configuration,
  which the person is asked about.
- In a repository with a hook manager, an installed worktree fires hooks at commit, so an unattended
  run there parks chains that go through today. The proposal says so.
- ADR 0016 stands: no new gate is eligible, and nothing is answered for a person.

## Alternatives rejected

- **Judging the screen of a pane at rest.** It guesses what a question is, where a file can state it.
- **Only telling a job not to end its turn while a command runs.** The harness may end it anyway.
- **A fifth job state for that wait, or relying on the multiplexer's view of a pane's processes.** The job
  is still running, and not every multiplexer reports processes. Such a report is optional evidence.
- **Requiring a dialog for every question.** Not every agent CLI has one, and long questions do not fit.
- **Clearing the input before sending.** It destroys what a person wrote.
- **Ending the turn with no wait** and relying on the person to ask. Gates would go unseen.
- **Letting each job install.** Package caches and the shared git configuration lie outside its worktree.
- **Linking the main tree's packages.** A job would write into the main tree through the link.
- **A lock file shared by the jobs.** It lies outside their worktrees, and a dead job would keep it held.
- **One code job at a time.** It gives up the reason to run pieces side by side.
