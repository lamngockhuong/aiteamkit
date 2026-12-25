# Run trace, the rare cases

What `shared/run-trace.md` leaves out: the cases an ordinary run does not meet, the reasons behind
its rules, and what a trace costs. A run opens one section of this file, when the table in
`shared/run-trace.md` sends it there; `atk:tailor` reads Retention, and whoever changes the trace
reads the rest. `shared/run-trace-details.md` is `../../shared/run-trace-details.md` relative to a
skill file.

## Names on gate lines

The names of the people who answered a gate stay, because who waited for whom is the point of the
line. Each is written as the Name column of the Team section of `.atk/profile.md` writes it, so one
person is counted once across skills. Names are compared as whole words in any order, without case,
punctuation or diacritics, `Đ` and `đ` folded to `d` like any marked letter. A given name first
loses an honorific, only where a word is left after it: a leading `anh`, `chị`, `em`, `ông`, `bà`,
`Mr`, `Mrs`, `Ms` or `Dr` standing as a word of its own, or a trailing `san` or `sama` standing as a
word or after a hyphen, or `さん`, `様`, `氏` or `先生` glued to the name or not, so `Hassan` and `Drew`
keep every letter. A Team row's Name never loses one, since `Anh` and `Em` are given names too. A
Name with no words, or one that starts with `TBD`, `N/A`, `-` or `?`, names nobody yet and is left
out of the match. A handle or an email address is compared with the Host identifier column of the
same table, where it has one, without a leading `@` and without case, and never with a Name.

A given name with the same words as a row's Name, or a handle equal to its Host identifier, is an
exact match. A given name whose words all appear among the words of a row's Name, or the other way
round, without the two being the same, is a partial match: `Khuong` against `Lam Ngoc Khuong`,
`Minh` against `Tran Minh`. In a script written without spaces, a given name that is the start of
the Name is a partial match too, `田中` against `田中太郎`. An exact match sets aside every partial
one. Rows that match exactly and hold the same Name are one match, as one person holding two roles
is; two Names that differ only by diacritics, `Trần Thị Hà` and `Trần Thị Hạ`, are two people, and a
given name matching both is a partial match of each. The row's Name is written unasked for an exact
match on one Name. Anything else, a partial match or a choice between Names, is confirmed with the
person, in the turn that collects the answer, or in one more question where the name came from
`user.name` after that turn; the row's Name is written on a yes, and the name as given otherwise. A
run with nobody to ask writes the name as given, since a word two people share is common enough in
the teams this kit serves to settle a question for the wrong one. These questions belong to the gate
they serve and write no line of their own. A profile with no Team section, or one whose table has
no Name column, counts as no table.

When the person running the skill in this conversation answers without giving a name, as one who
types `approve` does, the run takes `git config user.name` and matches it like a given name. A
person the table does not hold, or a run with no table or no profile, is written as that
`user.name` when they are the one running the skill, and otherwise as the name they gave. An email
address or a handle is never written, a `user.name` that is one included: the name as the person
gave it is written instead, or the role the gate asked when nobody gave one. A `user.name` of one
word in a script written with spaces is asked about once per session in an interactive one, and
counted as a handle by a run with nobody to ask; a name in a script written without spaces is never
counted as a handle for being one word.

## Answers the run did not ask for

An answer taken from the prompt that invoked the run is a `gate` line such as
`gate approval: Lam Ngoc Khuong, given in the prompt, no wait`, or, where no person brought it,
`gate approval: given in the prompt of a pane, no wait`.

An answer given in the prompt, or relayed, carries on its `gate` line the name of the person who
brought it into this session. The person who answered is a second name, which a record of the
answer, an `Answered by` cell among them, takes by the same matching. Whether a person brought it is
decided by what the session shows when the line is written, never by the header's `way`: a person
who typed the invocation and answers any later turn, or who answers any turn this run asked, is the
one who relayed it. Where no turn from a person appears, the line names the way the run was started
in that person's place, `given in the prompt of a pane, no wait`, and the name the answer itself is
attributed to, when it is attributed to one. Git never carries a trace, but anything that reads the
docs root does, per What the ignore file does not cover; what `atk:tailor` does before anything of
it is sent is that skill's to say.

Under `atk:orchestrate --unattended`, a gate passed provisionally is
`provisional, queued as <run-id> D<n>` with the wait `none` in the coordinator's trace, and
`unanswered, continued provisionally per <run-id> D<n>` with the wait `none` in the job's own.

## Past midnight

One trace holds one session, or the part of it that falls on one day, so every time in it but a late
`end` line, below, and a correction reported after the close, per After the close, falls on the day
its `<run-id>` names. That correction is the one line written out of time order: the `end` below it
closed the run before it was reported. A session is one conversation with the harness, from the
invocation to the close; a conversation resumed after it closed, or after the harness restarted, is
a new one. A session still running at midnight cuts at its first event after midnight. Before
writing that event, it writes `23:59 end: no artifact: past midnight, continued in <run-id>` as the
old trace's last line, and opens a new trace whose `<run-id>` carries the new day and that event's
time, the header repeated with the same subject and with `start` the commit checked out at the cut,
and that first event's line ending `, continued from <run-id>` with the old trace's name, so a
second half whose first was deleted never reads as a complete short run. A session whose first event
after midnight is its close does not cut: its `end` line goes into the old trace with its own time,
one of the two kinds of line whose time may fall on a later day, with a correction reported after
the close, since a marker after an artifact path would break the path. A gate asked before midnight
and answered after it is written in the new trace, with its whole wait. The two traces are a pair,
read as one run and kept or removed together, per Retention below.

## Taking up earlier work

A session that takes up a progress log an earlier session left, after a restart or a closed
conversation, writes each step that session finished as `step <n> <name>: skipped (done in
<run-id>)`, naming the earlier trace, so the new trace neither claims those steps ran again nor
reads as having skipped them. Where the earlier session left a pair, it names the first half; where
it left no trace, `skipped (done in an earlier session)`. A run that takes up a draft an earlier run
left with no progress log, as `atk:design-doc` does with a design at `DRAFT`, writes each step the
draft already covers as `step <n> <name>: skipped (in the draft)`. A later session that takes up the
same artifact, to record the answers to its open questions or to revise it, is a run of its own with
a trace of its own, its subject the artifact's path, which is what the earlier run's `end` line
names. Answers that arrive in a later session are that run's `gate` lines, and its waiting time
starts when it asks, since what passed between the sessions is no run's wait.

## After the close

A session is one conversation with the harness: one resumed after it closed, or after the harness
restarted, is a new one, with a trace of its own. In the same session, `end` is always the last
line, and opens with its time like every other event. A correction reported after the run closed is
written above it, with the time it was reported, even on a later day, and `end` keeps the time it
had. `end` is written when the workflow closes, with its artifact. An event of the same session
after it, an approver deciding what the artifact left open among them, is written with the kind the
table of `shared/run-trace.md` gives it, above `end`, and `end` moves below it with that event's
time and the same text. A trace whose last line is not an `end` line is a run that stopped without
closing, and `atk:tailor` counts it as interrupted, the same as an `end` line that says
`interrupted`. Both are read with or without the time before `end`, since traces written before the
time was asked for carry none.

## When the trace cannot be written

The check fails where the docs root is in no git repository, as under the `workspace` shape, where
the project is not a git repository at all, where `docs/derived` is a link out of the repository,
where an ignore file the project keeps in the trace directory does not cover the trace, or where the
harness refused the write. In each the run creates nothing further, writes no trace, and says so in
the one line `shared/run-trace.md` asks for; a skill of the `Not needed` group says it without
naming the profile.

A run lacks a tool only when the tool itself was refused or could not be run at all. The trace needs
the clock, without which it is not written and the run says so, a file write for itself and the
ignore file, and `git` through the shell for the two checks and for `git config user.name` when a
gate's name is taken from it. An interactive session may ask the person for each once; a headless
run is given them by the flags it was started with. A run lacking the file write, or `git` for the
checks, says which one it lacked. It lacks `git` only when `git rev-parse --show-toplevel`,
`git check-ignore` or `git config user.name` itself was refused or could not be run at all; a
refusal or an error of any other `git` command is no evidence, and the run still runs the three
itself. One of the first two answering no is the check failing. `git config user.name` refused, or
with no value, takes the name as given, and the trace is still written.

## How a run was started

More on `way`, for a run in doubt and for whoever counts it.

- `session`: a person invoked the skill in this conversation, by its slash command or a request they
  typed, and there is a positive sign of a person in it, such as an earlier turn of theirs or an
  answer to a question this run asked. A request that arrives alone, which is what a headless
  command such as `claude -p` or `codex exec` delivers and what a person typing a first message
  looks like too, is `unknown` unless another of the values is known.
- `subagent`: the run is an agent another agent spawned through the harness's own agent capability,
  and its task arrived as that agent's prompt.
- `pane`: the run is a separate agent CLI another agent started, in a terminal pane or as a headless
  command, and its task arrived from that coordinator rather than from a person typing.
- `skill`: another `atk` skill invoked this one in the same session as a step of its own, as
  `atk:fix` and `atk:implement` call `atk:review` in their review loops. The caller's `review` line
  is the one that counts the findings.
- `unknown`: none of the four can be told from what the run sees. A guess would be counted later as
  a fact.

The reader counts `way` as the run's own account, never as a fact about how it was started. The
agents that write no trace of their own are the band 1 reviewer of `atk:review`, a lens agent of a
`--challenge`, and an agent that reads wide, among others a skill spawns for part of its run.

## Why the rules are what they are

- **Two lines in every workflow.** Rule 10 of `shared/team-roles.md` alone was tried and was not
  enough: a run reads the skill it runs, and opens a shared file only when the skill sends it there.
- **Not a progress log.** `atk:fix`, `atk:verify`, `atk:implement` and `atk:orchestrate` keep
  writing theirs, per Progress log in `shared/artifact-paths.md`, because it holds what a resume
  needs. The trace holds what an analysis needs: which steps ran, who waited for whom, where a
  ceiling stopped the run. `atk:tailor --feedback` reads one trace or many, and is the only skill
  that judges what a trace means.
- **No flag for one run.** A person who wants one run untraced deletes that trace, which costs
  nothing, since it is derived.
- **The slug after the mask.** A request holding a token or an internal host never names a file.
- **A file write, not `mkdir`.** In an interactive session each kind of action is a permission the
  person grants, and a shell command and a file write are two. The file write makes the directories
  it needs.
- **An ignore file inside the directory.** There, `*` outranks a negation in the project's own
  `.gitignore`, `!docs/derived/**` among them, and it ignores itself, so it is never staged either,
  by a teammate's `git add .` or by `atk:git`. It is a file of the working tree, not of the git
  directory, which a headless run of Claude Code is refused the right to edit. A project that keeps
  its own there keeps it, and the check decides.
- **No command for the harness version.** It is a shell call outside `git`, a second permission
  question where the trace's file write is meant to be the only one, and the rule a person stores to
  answer it can allow more of that binary than its version.
- **Six kinds and one shape.** So a pattern across runs can be counted. What a note about the trace
  would say, that its ignore file was created, that a check passed, goes in the closing message.

## What the ignore file does not cover

Git is the only thing the ignore file keeps a trace from. A docs generator, an archive, or an image
build that reads the docs root reads `derived/traces/` too, and publishes the names and corrections
a trace holds unless the project leaves `derived/` out of it. Whether to do so is the project's
call; `Run trace: off` is the other answer.

## Retention

Twenty traces per skill, a fixed number. No run removes a trace on its own, since a delete would be
a second permission question on every run; only `atk:tailor --feedback <skill> --runs` removes the
oldest beyond twenty, by `<run-id>` order, on a yes, and within these limits:

- A pair cut at midnight, per Past midnight above, counts as one trace and is removed with its
  other half or not at all. It takes its place in the order by its first half, and is kept whole
  when either half is within the twenty.
- Only files whose names have the `<run-id>.md` shape, and only in that one directory. Anything else
  there is left alone.
- Only a trace that `git check-ignore -q` confirms as ignored is counted or removed. A tracked one,
  force-added by somebody, is left on disk, and the run says in one line that it left it and why.
- Never the trace of a run still in progress, the one `atk:tailor` is writing among them.

## Cost

Measured on 2026-10-14 with Claude Code 2.1.296, model sonnet, each skill run headless in a scratch
git repository with the file tools and `git` through the shell allowed, and once on Codex. Tokens
are an estimate, the bytes divided by four, not a count any harness reported.

| Skill | Run | Trace lines | Trace bytes | Tokens, estimated |
|-------|-----|-------------|-------------|-------------------|
| `atk:help` | state mode, no profile | 8 | 546 | about 140 |
| `atk:plan` | a one-step plan from a description | 10 | 770 | about 190 |
| `atk:implement` | the same change, small gate, `--no-review` | 10 | 960 | about 240 |
| `atk:help` on Codex | state mode, codex-cli 0.162.1, `--sandbox workspace-write` | 8 | 346 | about 90 |

What every traced run pays besides the file it writes:

- Reading `shared/run-trace.md`, at most 9,000 bytes, about 2,250 tokens by the same estimate. The
  runs above read a single file of 24,867 bytes, about 6,200 tokens, before the rare cases moved
  here. Most of a run's cost is the reading, not the trace.
- A skill of the `Not needed` group reads the `Run trace` line and the Team section of the profile
  when there is one, which costs the profile's size once; a run that already reads the profile pays
  nothing more.
- `git` through the shell: `rev-parse --show-toplevel` and one `check-ignore` before the trace, and
  `config user.name` when the person running the skill answers a gate without giving a name, or is
  not in the Team section.
- A question to the person for a partial name match, folded into the gate's own turn where it can
  be, and one per session for a one-word `user.name`.
- Permission. In Claude Code's default mode the first file write of the run, the ignore file in a
  project that has none, is one question to the person, and a person who allows edits for the
  session is asked nothing more; `git` reads are not asked about. Measured headless, where the
  refusal stops the trace: one refusal for the trace, where the shell `mkdir` the file has since
  dropped cost two.
- `way`. A headless `claude -p` run wrote `session` in every run measured, before a request arriving
  alone was made `unknown`; that rule has not been measured yet.
