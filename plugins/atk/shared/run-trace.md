# Run trace

What every run of every `atk` skill leaves behind, per rule 10 of `shared/team-roles.md`.
`shared/run-trace.md` is `../../shared/run-trace.md` relative to a skill file.

An ordinary run needs this file alone. When a case below arises, open its section of
`shared/run-trace-details.md`.

| Case | Section |
|------|---------|
| A gate's name is not settled by Names below | Names on gate lines |
| An answer came in the prompt, through another agent, or from a person passing on someone else's, or a gate was passed provisionally | Answers the run did not ask for |
| The next event falls after midnight | Past midnight |
| The run takes up, to finish or revise it, a progress log, a draft or an artifact an earlier run left | Taking up earlier work |
| Something happens, or the conversation is resumed, after `end` was written | After the close |
| It is in doubt which `way` started the run | How a run was started |
| A check fails, a tool the trace needs is refused, or `user.name` is empty | When the trace cannot be written |

A run that writes nothing, `--audit`, `--check` and `--report-only` among them, still writes its
trace. Wherever a file of the kit says a run writes or changes nothing, the trace and its ignore
file are the exception it means, and nothing else is: neither is staged, offered for a commit, or
named as the run's output. A progress log, per `shared/progress-log.md`, is a separate file.

## When it is off

`Run trace: off` in the Docs section of `.atk/profile.md` turns traces off: the run writes none and
says nothing about it. A missing line and a missing profile both mean on. No flag and no override
turns it off. A skill of the `Not needed` group of `shared/project-profile.md` reads that line and
the Team section when the profile is there, and still never mentions the profile.

## Where it lives

`<docs root>/derived/traces/<skill>/<run-id>.md`: the docs root per Root in
`shared/artifact-paths.md`, `<skill>` the folder name, `<run-id>` `<YYMMDD-HHMM>-<slug>`: the local
time the run started, from `date +%y%m%d-%H%M` or PowerShell's `Get-Date -UFormat` with that format,
never guessed, nor is an event's time; and a kebab-case slug of the subject, six words at most, made
after the subject was masked. With no subject the slug is the mode, or `run`. A name already taken
gets `-2`, `-3`, before `.md`. With several repositories, the first case of that file's table says
which one holds the trace, and the `git` commands below run there.

Before its first step, the run does these in order, and stops at the first that fails:

1. **Inside the repository.** The real path of `<docs root>/derived/traces/`, or of its nearest part
   that exists, symbolic links resolved, sits inside what `git rev-parse --show-toplevel` prints.
2. **The ignore file.** Where `<docs root>/derived/traces/.gitignore` is missing, create it holding
   the single line `*`, with the harness's file write, never a shell `mkdir`. Where it is present,
   never write to it, whatever it holds. The closing message names it when this run created it.
3. **The check, mandatory.** `git check-ignore -q <trace path>` exits 0. Only then create the trace.

Where one fails, the run writes no trace, says so in one line before its first step, with what
failed, and goes on. The clock, the `git` reads behind `branch` and `start`, and
`git config user.name` under Names are the only other commands run for the trace.

The trace is written as the run goes, line by line. No run removes one, but for `atk:tailor` under
Retention in the details.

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

Every field, always, in that order, with nothing added:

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
- `subject`: a ticket key, a pull request number in its host's form, `#12` or `!12`, a path, a slug
  of the description, or `none`.
- `branch`, `start`: the branch, `(detached)` on a detached `HEAD`; the short commit, `(none)`
  before the first.
- `profile`: `present` or `absent`. `tailor`, `intake`, `catchup`, `estimate`, `design-doc`,
  `breakdown`, `incident`, `retro`, `onboard` and `handover` leave the field out.
- `override`: `none`, `applied`, or `not applied` with the status that kept it from applying.

An agent a skill spawns for part of its run, a reviewer, a lens or a wide reader, writes no trace:
the session that spawned it writes the `step` lines from what it reports. An agent given a skill to
run writes that skill's.

### The event kinds

Six kinds, and no others:

| Line | Written when |
|------|--------------|
| `step <n> <name>: ran`, `skipped (<reason>)`, or `failed, <what, by kind>` | a numbered step of the workflow reaches an outcome. One that runs only when asked for, and was not, is `skipped (not requested)`. Steps a mode replaces share one line with one outcome, `step 1-5 answer mode: ran`. A run that stops writes no line for the steps after it |
| `gate <kind>: asked <name>, waited <time>, answered`, `unanswered` or `refused`; `given in the prompt, no wait`, or `given in the prompt of <way>, no wait`; or a provisional form, per the details | the run asked a person for an approval, a confirmation or an answer, open questions it left included. A question put to someone outside the session and still open at the close is `unanswered`, its wait counted to the close |
| `stop: <ceiling or escalation>, <person>` | a ceiling ends a loop, or a decision is handed to a person |
| `review: <counts by severity>, round <n> of <m>`, or `closing read` | a review returns, its own or one it called. For a challenge, once its objections are answered: how many were raised, merged, dropped, changed and open, and the lenses that ran, with no round |
| `corrected by hand: <what, in the person's words>` | a person says in the session what they changed in the output or what the run got wrong. Never inferred from a diff, never an answer to a gate |
| `end: <artifact path>`, `no artifact: <why>`, or `interrupted` | the run closes, or knows it is stopping. Always the last line: a later event goes above it. After a correction `end` keeps its time; after any other it takes that event's |

Nothing else is written, a note about the trace itself included, and the run writes no other file in
that directory.

### Names

A gate names the person who gave the answer in this session, never one they speak for, as the Name
column of the Team section of the profile writes it. When the person running the skill answers
without giving a name, take `git config user.name`. Write a name unasked when it is one Name of the
table, letter for letter, and no other Name has the same words, whatever their order, case,
punctuation or diacritics, or, where the profile has no Team section with a Name column, when it has
two words or more. Never write an email address or a handle. Any other case is settled by Names on
gate lines in the details, before the line is written.

## What a trace never holds

- Conversation text, a file's content, a command's output or a failure's text: `lint failed`, no
  more. The name on a `gate` line and the words of a `corrected by hand` line are kept.
- A secret value, by rule 9 of `shared/team-roles.md`, a real person's data, or an internal host.
  Each is written `<redacted: kind>`, on every line: the subject before its slug is made, each flag
  value, each `corrected by hand` line. The list of kinds is The data a record must not carry in
  `skills/qa/references/test-run.md`.
- A judgement of the run.
