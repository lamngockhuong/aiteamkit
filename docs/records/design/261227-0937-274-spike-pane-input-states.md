---
title: "Spike: can a coordinator tell an empty input, typed text and a suggestion apart in an agent's pane"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: "#274"
---

Approved by Lam Ngoc Khuong on 2026-12-27, by instruction to the agent. Two decisions came with it: the
rule under Recommendation goes straight into change 1 of the design, citing this record, with no design
to replace the approved one; and OpenCode counts as an agent whose input cannot be read until it is tried
again with a model that has quota.

# Spike: can a coordinator tell an empty input, typed text and a suggestion apart in an agent's pane

Design: `docs/records/design/261227-0555-274-orchestrate-pane-job-gaps.md`, whose change 0 is this spike.

## In short

You type "wait, do not" in a job's pane and stop to think. The coordinator has a line to send. Read
as plain text, your words and a suggestion the agent drew by itself look exactly alike. Read with
styling kept, they do not: a suggestion and the sample text of a fresh start are drawn faint, and
typed text is not.

- **Typed text against a suggestion or an empty input: yes on Claude Code and on Codex**, with styling
  kept. None of 73 readings of typed text was taken for empty.
- **From plain text: no.** The same words, typed and suggested, gave the same screen.
- **OpenCode is not settled.** Its free quota ran out before a turn could finish.
- **An empty input does not prove that no dialog is open**, which the design assumes. On Claude Code an
  empty input was seen for about 0.7 seconds while a permission dialog was still waiting. Text sent
  into a dialog approved the command on both agents, on Codex without Enter.

By the test written before looking, this is **only for some agents**, and only with the rule under
Recommendation. One plain "is the input empty" reading is not enough.

## Question

Can a coordinator tell an empty input, typed text and a suggestion apart in an agent's pane, from what
the multiplexer lets it read?

The answer unblocks change 1 of the design, points 1 and 3. It separates option B of point 3, read the
input and send only into an empty one, from option A, check the state only. If typed text cannot be
told from a suggestion, B holds jobs for nothing or sends a person's words.

## Time box

One hour, set by Lam Ngoc Khuong, the Tech Lead. Used: about 18 minutes, from 09:37 to 09:55 on
2026-12-27, two of them waiting for a person to answer the trust prompts. Writing and the checks of
the repository are not counted.

## What would count as an answer

Written before looking, before any agent was started.

Six states per agent: **E** empty; **P** empty with the placeholder of a fresh start; **S** a
suggestion after a finished turn; **T1** one typed line, unsent; **T2** several typed lines, unsent;
**D** a permission dialog open. Each is produced on purpose, so the true state is known, then read as
plain text and with styling kept.

- **Yes**: on every agent tried, a rule stated from the screen alone puts T1 and T2 on one side and E,
  P and S on the other, with D never read as empty, in every reading, at two pane widths at least.
- **No**: on every agent tried, some T1 or T2 reading is the same as an E, P or S reading, styling
  included, so no rule can separate them.
- **Only for some agents**: the rule holds on one agent and fails on another, or needs a mark that
  belongs to one agent.

One typed text read as empty is enough to fail a rule: it sends a person's words. A suggestion read as
typed text does not fail it, but is counted, since it makes a job wait for nothing.

A state that could not be produced is reported as not seen, never as passed.

## What was done

A prototype only, on one Linux machine, with the owner's own settings left as they are: the theme
follows the terminal, and Claude Code runs with vim keys. Each agent ran in one empty scratch
directory, in panes opened for the trial: Claude Code in its asking mode, Codex asking on request with a
read-only sandbox for its dialogs, OpenCode with its defaults. The readings were taken from the visible
screen, as plain text and with styling kept, by a scratch script that was discarded with its captures.

| Agent | Version | Tried |
|-------|---------|-------|
| Claude Code | 2.1.358 | All six states |
| Codex | codex-cli 0.177.4 | Five states. No suggestion appeared in 8 turns |
| OpenCode | 2.3.2 | Three states and an empty input after a failed turn. No suggestion and no permission dialog: the free quota was used up on the first turn |

Text was put in the input without submitting it, cleared, and read again. Widths of 80, 45 and 28
columns were set on Claude Code and Codex, beside the full width of 168.

## Findings

### 1. What each state looks like

"Told apart" means from typed text, or for typed text from the rest.

| State | Claude Code | Codex | OpenCode |
|-------|-------------|-------|----------|
| Empty | Nothing after the prompt mark, or a hint | Always its fixed hint | Nothing after the mark, once a turn was tried |
| Hint of a fresh start | `Try "..."`, faint. Told apart with styling only | `Ask Codex to do anything`, faint. Told apart with styling, or by its fixed wording | `Ask anything... "..."`, grey. Told apart with styling only |
| Suggestion after a turn | Faint. Told apart with styling only | Not seen | Not seen |
| One typed line | Normal. Told apart | Normal. Told apart | Bright. Told apart |
| Several typed lines | Normal, on several rows. Told apart | The same | The same |
| Permission dialog | Usually no input on the screen, but see finding 3 | No input on the screen | Not seen |

- **The mark is the style, and it differs per agent.** Claude Code and Codex use the terminal's faint
  attribute (SGR 2). OpenCode uses a colour: grey `128,128,128` for the hint, `238,238,238` for typed
  text. *Confirmed by the prototype.*
- **Plain text cannot do it.** A suggestion was read, then the same words were typed: the two plain
  screens were identical and the styled ones differed. Nor can the hint be learned by its wording:
  Claude Code showed four different ones across its starts. *Confirmed.*
- **Width does not matter** on Claude Code and Codex, down to 28 columns, where a line wrapped onto
  three rows. The whole input has to be read, not its first row. *Confirmed.*
- **Theme.** Only one was tried. Faint is an attribute and not a colour, so it should survive a theme
  change; OpenCode's greys should not. *Inferred.*
- **Without colour the difference is gone.** Claude Code started with `NO_COLOR=1` drew its hint exactly
  like typed text. That errs on the safe side: the hint is read as typed text. *Confirmed, one start.*
- **A suggestion comes late, or not at all.** It appeared about 1 second after the turn ended when it
  did, and not in every turn. *Confirmed.*

### 2. How often a reading was wrong

Readings of a known state, scored by three ways of reading. A reading is wrong when it takes typed text
for empty (dangerous) or a hint or suggestion for typed text (a wait for nothing).

| Agent | True state | Readings | Plain text, any text is typed: wrong | Styling: wrong | Styling and the prompt mark: wrong |
|-------|------------|----------|---------------------------------------|----------------|------------------------------------|
| Claude Code | Typed | 43 | 0 | 0 | 0 |
| Claude Code | Suggestion, 3 wordings | 25 | 25 | 0 | 0 |
| Claude Code | Hint of a fresh start | 15 | 15 | 0 | 0 |
| Claude Code | Blank | 10 | 0 | 0 | 0 |
| Claude Code | Shell mode, nothing after `!` | 1 | 1 | 1 | 0 |
| Codex | Typed | 30 | 0 | 0 | 0 |
| Codex | Fixed hint | 23 | 23 | 0 | 0 |
| Codex | Shell mode, nothing after `!` | 2 | 2 | 2 | 0 |
| Both | Only spaces typed | 2 | 2 | 2 | 2 |

These are readings, not independent trials: many repeat one state at another width or after a clear,
and the 25 of a suggestion cover three wordings. Zero wrong in 73 is good evidence for these two
versions, and not a promise. OpenCode is left out: 6 typed readings were all bright and its hints all
grey, too few to state a rate.

- **Shell mode is the dangerous one.** With `!` typed, both agents replace the prompt mark by `!` and show
  nothing after it. Read by style alone it is an empty input, and a line sent there would run as a shell
  command. OpenCode does the same with a grey hint, `Run a command...`. Checking that the prompt mark is the
  usual one catches it on Claude Code and Codex.
- **Only spaces** read as empty. Nothing of value is lost.

### 3. An empty input does not prove that no dialog is open

The design says that an empty input on the screen shows that no dialog is open. That is false on Claude
Code 2.1.358.

- **A draft and a dialog share the screen.** When a person was typing as the dialog opened, both stayed
  visible, with "Send or clear your message to answer", and the multiplexer reported the pane as at rest,
  not as blocked. *Confirmed: once with a draft typed first, and 8 of 8 times in one session when the text
  was typed on the dialog.*
- **For about 0.7 seconds after that draft is cleared, the input is empty and the dialog still open.** This
  was seen in 8 of 8 clears. In 6 of them at least one reading also found the pane at rest, which is
  exactly what the design takes as safe to send. After at most 1 second the input was gone and the pane
  was `blocked`. *Confirmed in one session. In two later sessions text typed on a dialog was ignored, so
  the window could not be produced again. Why the sessions differ is not known.*
- **A start dialog can also read as at rest.** Codex's prompt to review hooks was reported as idle. No input
  was on the screen, so reading the input still prevents a send. *Confirmed, once.*

**What a wrong send does:**

| Sent into an open permission dialog | Result |
|-------------------------------------|--------|
| Codex: the word `yes`, no Enter | The `y` approved the command and it ran, 1 of 1. The dialog also has `p`, which allows such commands for good |
| Claude Code: a line, then Enter | The highlighted "Yes" was taken and the command ran in 2 of 3. In the third, the line was queued and nothing was approved |

The commands only created empty files in the scratch directory.

### 4. The probe of point 3

The design's probe reads the empty input, puts a marker word there unsent, reads again and compares.

- **It is not enough.** On all three agents the two readings differ, so the probe passes even when it reads
  plain text, and every later suggestion is then taken for typed text (25 of 25 on Claude Code).
- **It cannot detect that an agent shows suggestions.** The probe agent has finished no turn, so none is
  there yet. A fresh hint is a stand-in: on Claude Code it has the same style as a suggestion.
- **It is enough with one addition: compare the styles.** The hint before the marker and the marker itself
  must be drawn differently. The probe then records the usual prompt mark and the hint style. If the two
  look the same, as under `NO_COLOR`, or no hint is shown, a later suggestion cannot be recognised and
  reads as typed text.
- **It must not type into a dialog.** By finding 3 the marker alone could answer one. The probe types only
  once an input with its prompt mark is on the screen.

### 5. Seen on the way

- **Vim keys eat the first letters.** With the input in NORMAL mode, `Answer to stop 1` sent as raw keys
  arrived as `nswer to stop 1`. Sent as a bracketed paste it arrived whole, 1 of 1.
- **A failed turn may put the sent line back.** OpenCode, out of quota, showed the coordinator's own line in
  the input again. It reads as typed text, and a person is then asked about words that are not theirs.

## Recommendation

A recommendation. The Tech Lead decides.

**Option B of point 3 stands**, for an agent whose probe shows that hints and typed text are drawn
differently. Option A is ruled out by finding 3. The rule, written for any multiplexer and any agent:

> 1. Read the whole input **with its styling**. Where only plain text can be read, any text in the input
>    counts as typed.
> 2. The input is **empty** only when all of these hold: the pane is at rest; the input is on the screen
>    with the prompt mark the probe recorded; nothing on the screen asks for a choice or a confirmation;
>    and nothing follows the mark, or every visible character has the hint style the probe recorded.
> 3. Read **twice, at least 2 seconds apart**. Both readings must say empty. Then send at once.
> 4. **Anything else is not empty**: another prompt mark, mixed styles, no input, a reading that failed.
>    Send nothing, clear nothing, tell the person which pane.
> 5. Never type to find out. Outside the probe's own pane, a marker mixes with a person's words or answers
>    a dialog.
> 6. Send as a paste where the multiplexer can, then Enter, and check that the pane left rest.

**When in doubt, read as typed text.** Doubt costs a wait and a question to a person. The other mistake
sends their words or approves a command.

The 2 seconds come from the window of finding 3, which had closed within 1 second in 8 of 8 clears. That a
second reading catches it is **inferred**, not tried: the window did not come back when the rule was run.
In that run the rule accepted a truly empty input 5 of 5 times and refused typed text and shell mode 3 of 3.

**Where this differs from the approved documents.** Neither was edited.

| Document | Says | Found |
|----------|------|-------|
| Design, point 1, "The rule on typing changes" | An empty input on the screen shows that no dialog is open | Not on Claude Code. Two readings and a look for a dialog are needed |
| Design, point 1, same place | A line sent with Enter would answer a dialog | On Codex one letter is enough, without Enter |
| Design, point 3, "Where it cannot be read" | The probe compares two readings | They must be compared by style, or the probe passes and suggestions still hold jobs |
| ADR 0028, Consequences | A suggestion may be taken for typed text and hold a job | True for plain text. With styling, 0 of 25 on Claude Code |

ADR 0028's decision, that nothing is sent into an input that is not empty, holds. What changes is how
empty is established.

## Still unknown

| Not answered | Who or what answers it |
|--------------|------------------------|
| Whether two readings 2 seconds apart catch the window of finding 3 in practice, and why one session of Claude Code let text into the dialog and later ones did not | A trial in change 1, by its author |
| OpenCode: a suggestion after a turn, a permission dialog, several widths | A short second spike, once Lam Ngoc Khuong provides a model with quota |
| Whether Codex ever shows a suggestion after a turn | The author of change 1, from Codex's documentation or a longer run |
| Other themes, a light terminal, and agents with suggestions turned off. They need a change of settings, which this spike was not allowed to make | Lam Ngoc Khuong, on a machine or profile where settings may change |
| Whether another multiplexer keeps the styling when it returns a screen | The probe, on each machine |
| Newer versions of each agent. All of this is drawing, which any release may change | The probe, at each run |
