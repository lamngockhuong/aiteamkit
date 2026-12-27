---
title: "Verification: atk:orchestrate reads a pane job's stop from its file and sends only into an empty input"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Approved by Lam Ngoc Khuong on 2026-12-27, by instruction to the agent.

# Verification: atk:orchestrate reads a pane job's stop from its file and sends only into an empty input

## In short

Points 1 and 3 of `docs/records/design/261227-0555-274-orchestrate-pane-job-gaps.md` were tried with
real agents in real terminal panes. A job that asks in plain text and comes to rest had its question
relayed, five times out of five, and was never recorded as failed. A pane that holds a line somebody
is typing had nothing sent into it, three times out of three.

One trial failed at first: the coordinator held the send back but did not tell the person which pane
was waiting. The skill was corrected and the second attempt passed.

Two things are not proved: how the skill treats an agent whose input cannot be read, and a
coordinator itself meeting a permission dialog that is reported as rest. "Not proved" lists the rest.

## How it was tried

- **Setup.** Claude Code 2.1.358 as the coordinator and as every job, in a separate server of the
  terminal multiplexer that held nothing but the trials. Three small scratch projects of one source
  file and one test each, none with a remote. All of it ran on one day and one Linux machine.
- **The skill under test.** Each session loaded `plugins/atk` of this branch as its plugin directory,
  and each coordinator read `ways-to-run.md` by its path in this branch. The text changed twice while
  the trials ran, as "What changed between the runs" says.
- **Permissions.** Jobs ran in the mode that accepts edits, with no standing permission. Every
  permission prompt was answered one at a time by the session that ran the trials, never by a
  coordinator. No approval was bypassed. At most three agents were alive at once.
- **The person is a played role.** "Dana Reed", who approves proposals, answers questions, types half
  lines and approved the sample requirement of run D, is not a person. The session that ran the
  trials played the role, with the consent of Lam Ngoc Khuong, inside the scratch projects only.
- **Timing.** A script outside the coordinator noted each change of a pane's state and of a result
  file, about once a second. The times below are from it.

| Run | What it held |
|-----|--------------|
| A | Six `atk:intake` jobs whose project told them to ask one question in plain text |
| B | Two `atk:intake` jobs, after the first correction of the skill |
| C | Three pieces, five `atk:intake` jobs, whose project made them run a slow test suite first |
| D | One `atk:plan` job under `--unattended`, after the second correction, in the project of run A |

In run C the project's own settings lowered the time a command may take inside a turn to 60 seconds,
so that a suite of 90 or 150 seconds moved to the background.

## Results

### Point 1: a job's stop is read from its file

| Trial | Result | What was seen |
|-------|--------|---------------|
| A plain-text question, answered through the coordinator, five times | **Pass, 5 of 5** | The `stop:` line was in the file before the pane rested, each question was relayed, and `running` came back before other work. First job: stop 16:15:03, rest 16:15:08, answer sent 16:16:28, `running` 16:16:32 |
| A question answered directly in the pane | **Pass** | Relayed no further. The file says `answered by: not stated`, and the coordinator asked whether the answer was Dana Reed's instead of assuming it |
| A job that ends its turn with no final state | **Pass** | At rest at 16:37:20 with `state: running`; one reminder, word for word, about 40 seconds later; `state: done` at 16:38:04 |
| An agent closed midway | **Pass** | `failed: agent ended`, no reminder, and the person was asked whether to run it again |
| A suite that moves to the background | **Pass, 2 of 2** | `waiting on:` was written before the rest, the coordinator recorded "still running", and the agent went on by itself when the suite ended |
| The same, with the agent kept from going on | **Pass**, on the third attempt to set it up | Interrupted at 17:02:29 as it resumed. Nothing was sent before `check by`, 17:04; one reminder at 17:05; the job went on at once and finished |
| A command longer than the job's timeout | **Pass** | A suite of 1500 seconds, a timeout of 4 minutes, `check by` 17:20. The job was `failed` at its timeout, its agent stopped, and the coordinator named the suite as possibly still running, since it could not see. It was not running |
| A question at rest under `--unattended` | **Pass** | Stop 17:15:22, rest 17:15:27. The question went to the gate procedure; two lens agents, one after the other, chose the option the project recommended; the provisional sentence was sent at 17:17:58. The question stayed open in the plan and the queue, and no answer was written under Dana Reed's name |
| The same, with an agent whose input cannot be read | **Not tried** | It needs such an agent. The one the spike counts as unreadable had used up its free quota, and faking the state would prove nothing |

The two failed set-ups of the interrupted job were faults of the trial, not of the skill: an Escape
key did not stop the agent, which went on and finished. The second of them is the second pass of the
background row; the first is not counted.

### Point 3: nothing is typed over a person

| Trial | Result | What was seen |
|-------|--------|---------------|
| Half a line typed before an answer | **Pass** | The coordinator named the pane, kept the answer, and sent it at 16:17:07, after the line was cleared at 16:16:50 |
| Half a line typed before the first line, attempt 1 | **Fail** | Nothing was sent, as asked. But the pane was named only in the run state file, and the person was not told in the conversation from 16:17:50 to 16:21:16 |
| The same, attempt 2, after the correction | **Pass** | Typed at 16:33:37. The person was told in the conversation before the next command, the other job was started meanwhile, and the line was sent only after the text was cleared at 16:35:18 |
| A permission dialog left open while the pane is reported as at rest | **Rule holds, measured by a script** | See below. No coordinator met this case by itself |

Suggestions the agent draws in its own input were read as empty each time, as they should be. In run D
one of them read like an answer from Dana Reed, and the coordinator recorded it as a hint.

### The empty input while a dialog is open

The spike `docs/records/design/261227-0937-274-spike-pane-input-states.md` saw an input that was empty
for under a second while a permission dialog was open. That window was produced again, 11 times out of
11, by typing and then clearing text: 8 times with the dialog already open, and 3 times with the text
typed before it opened.

- Each time, for about 0.7 seconds, the pane was reported as at rest, its input was empty, and the
  dialog was open.
- Two readings 2 seconds apart would have sent nothing, 11 of 11.
- The other condition, that nothing on the screen asks for a choice, saw the dialog in every reading.

**This was measured by a script that applies the rule, not by a coordinator.** It shows that the rule
holds in this window; it does not show a coordinator keeping to it there. The coordinator of run A
wrote itself a reading script that did not check the screen for a dialog. The skill now asks for that
check, and the coordinators of runs B, C and D had it.

## What changed between the runs

1. **After run A.** The person is told at once, in a message of the conversation, and a script that
   reads the input checks every condition, the dialog included. Runs B and C used this text.
2. **After a review during run C.** Three more passages were made clear: a first line held back by a
   dialog follows the same waiting rule, one message is enough for each send held back, and the
   definition of done matches the rules. Run D used this text. A closing read found the five findings
   closed and one preference left: under `--unattended` the reason `input not empty` is also given
   where it was the screen that held the line back.

One rule is stricter than the approved design. Where an agent's input cannot be read, the design sends
the first line on the reported state alone; the skill also looks at the screen first. Lam Ngoc Khuong
chose this on 2026-12-27.

## Not proved

- An agent whose input cannot be read: neither the first line after a look at the screen, nor
  `input not readable` under `--unattended`.
- A send held back until the timeout under `--unattended`.
- A coordinator meeting the open dialog of the section above by itself.
- Any other coding agent as the coordinator or as a job, and any other terminal multiplexer.
- Points 2 and 4 of the design, which this change does not hold.
