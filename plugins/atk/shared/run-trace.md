# Run trace

What every run of every `atk` skill leaves behind, so that a run nobody watched can still be read
afterwards, per rule 10 of `shared/team-roles.md`. `shared/run-trace.md` is
`../../shared/run-trace.md` relative to a skill file. A trace records facts another reader could
check, never an opinion of the run.

This file is all an ordinary run needs. `shared/run-trace-details.md` holds the rare cases, one per
section: open the section named, and only when its case arises.

| Case | Section |
|------|---------|
| A gate's name is not settled by Names below | Names on gate lines |
| An answer came in the prompt or through another agent, or a gate was passed provisionally | Answers the run did not ask for |
| The next event falls after midnight | Past midnight |
| The run takes up, to finish or revise it, a progress log, a draft or an artifact an earlier run left | Taking up earlier work |
| Something happens after `end` was written | After the close |
| A check fails, or a tool the trace needs is refused | When the trace cannot be written |

A run that writes nothing, `--audit`, `--check` and `--report-only` among them, still writes its
trace. Wherever a file of the kit says a run writes or changes nothing, the trace and its ignore
file are the exception it means, and nothing else is: neither is staged, offered for a commit, or
named as the run's output. A progress log, per `shared/artifact-paths.md`, is another file, written
as well.

## When it is off

`Run trace: off` in the Docs section of `.atk/profile.md` turns traces off: the run writes none and
says nothing about it. A missing line and a missing profile both mean on. No flag and no override
turns it off. A skill of the `Not needed` group of `shared/project-profile.md` reads that line and
the Team section when the profile is there, and still never mentions the profile.

## Where it lives

`<docs root>/derived/traces/<skill>/<run-id>.md`: the docs root per Root in
`shared/artifact-paths.md`, `<skill>` the folder name, `<run-id>` `<YYMMDD-HHMM>-<slug>`, the time
the run started and a slug of the subject, made after the subject was masked. With no subject the
slug is the mode, or `run`. A name already taken gets `-2`, `-3`, before `.md`. In a project of
several repositories, that file says which one holds the trace, and the `git` commands below run
there.

Before its first step, the run does these in order, and stops at the first that fails:

1. **Inside the repository.** The real path of `<docs root>/derived/traces/`, or of its nearest part
   that exists, symbolic links resolved, sits inside what `git rev-parse --show-toplevel` prints.
2. **The ignore file.** Where `<docs root>/derived/traces/.gitignore` is missing, create it holding
   the single line `*`, with the harness's file write, never a shell `mkdir`. Where it is present,
   never write to it, whatever it holds. The closing message names it when this run created it.
3. **The check, mandatory.** `git check-ignore -q <trace path>` exits 0. Only then create the trace.

Where one fails, the run writes no trace, says in one line before its first step what failed and that
no trace will be written, and goes on. No other command is run for the trace, but for
`git config user.name` under Names.

The trace is written as the run goes, line by line, so a run that dies halfway leaves what it did.
No run removes one, but for `atk:tailor` under Retention in the details.

## The shape

Two header lines, then one line per event, each opening with its time, `end` included:

```
skill: implement | kit: 0.1.8 | harness: claude-code 2.1.4 | way: subagent | flags: none
subject: #15 | branch: feat/15-export | start: 6dfab99 | profile: present | override: applied
15:32 step 1 plan gate: ran, plan path given
15:33 gate approval: asked Lam Ngoc Khuong, waited 1m 40s, answered
15:38 step 2 write the code: ran
15:41 step 3 verify by layer: lint ran, test skipped (no Test command in the profile)
15:43 step 4 tidy the change: ran
15:50 review: 1 BLOCKING, 2 SHOULD FIX, round 2 of 2
15:52 stop: review ceiling, escalated to Lam Ngoc Khuong
15:52 step 5 review and fix: failed, review ceiling reached
15:52 end: no artifact: escalated, BLOCKING finding open
```

### The header

Every field is always written, in that order, with nothing added:

- `kit`: the `version` in `../../.claude-plugin/plugin.json` relative to the `SKILL.md`, or its
  `.cursor-plugin` or `.codex-plugin` twin, read first; `unknown` only when none can be read.
- `harness`: its name, and its version only when the run's context gives one. No command is run for
  it.
- `way`: `skill`, another `atk` skill, which writes its own trace too, invoked this one in the same
  session; `subagent`, an agent spawned it through the harness; `pane`, an agent started it as a
  separate CLI; `session`, a person invoked it, and the conversation shows an earlier turn of theirs
  or an answer to this run; `unknown` otherwise, a request that arrives alone included. Never a
  guess.
- `flags`: those of the invocation, or `none`. One given in a later turn is the answer on a `gate`
  line.
- `subject`: a ticket key, a pull request number, a path, a slug of the description, or `none`.
- `branch`, `start`: the branch and the short commit, or `(detached)` and `(none)`.
- `profile`: `present` or `absent`. `tailor`, `intake`, `catchup`, `estimate`, `design-doc`,
  `breakdown`, `incident`, `retro`, `onboard` and `handover` leave the field out.
- `override`: `none`, `applied`, or `not applied` with the status that kept it from applying.

An agent a skill spawns for part of its run writes no trace; the session that spawned it writes the
`step` lines from what the agent reports.

### The event kinds

Six kinds, and no others:

| Line | Written when |
|------|--------------|
| `step <n> <name>: ran`, `skipped (<reason>)`, or `failed, <what, by kind>` | a numbered step of the workflow reaches an outcome. One that runs only when asked for, and was not, is `skipped (not requested)`. Steps a mode replaces share one line, `step 1-5 answer mode: ran`. A run that stops writes no line for the steps after it |
| `gate <kind>: asked <name>, waited <time>, answered`, `unanswered` or `refused`; or, per the details, `given in the prompt, no wait`, `given in the prompt of <way>, no wait`, `provisional, queued as <run-id> D<n>`, or `unanswered, continued provisionally per <run-id> D<n>` | the run asked a person for an approval, a confirmation or an answer, open questions it left included. A question put to someone outside the session and still open at the close is `unanswered`, its wait counted to the close |
| `stop: <ceiling or escalation>, <person>` | a ceiling ends a loop, or a decision is handed to a person |
| `review: <counts by severity>, round <n> of <m>`, or `closing read` | a review returns, its own or one it called. For a challenge: objections raised, merged, dropped, changed and open, and the lenses that ran |
| `corrected by hand: <what, in the person's words>` | a person says in the session what they changed in the output or what the run got wrong. Never inferred from a diff, never an answer to a gate |
| `end: <artifact path>`, `no artifact: <why>`, or `interrupted` | the run closes, or knows it is stopping. Always the last line: a later event of the session goes above it, and `end` moves below with that event's time |

Nothing else is written, a note about the trace itself included, and the run writes no other file in
that directory.

### Names

A gate names the person who answered, as the Name column of the Team section of the profile writes
it. When the person running the skill answers without giving a name, take `git config user.name`.
Write a name unasked when it is one Name of the table, letter for letter, and no other Name differs
from it only by case or diacritics, or, where the profile has no Team section with a Name column,
when it has two words or more. Never write an email address or a handle. Any other case, a partial
match, a handle, a name the table does not hold or a one-word `user.name`, is settled by Names on
gate lines in the details, before the line is written.

## What a trace never holds

- Conversation text, a file's content, a command's output or a failure's text: `lint failed`, no
  more.
- A secret value, by rule 9 of `shared/team-roles.md`, a real person's data, or an internal host.
  Each is written `<redacted: kind>`, on every line: the subject before its slug is made, each flag
  value, each `corrected by hand` line. The list of kinds is The data a record must not carry in
  `skills/qa/references/test-run.md`.
- A judgement of the run: "went well", "the user seemed unhappy".
