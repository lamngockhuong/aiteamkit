# Before-and-after evidence

How a run shows what the system did before a change and what it does after it, in a form a reader
who does not read tests can check: the input, the output on the original code, the output on the
change, side by side. Referenced from `skills/<name>/SKILL.md` and its references as
`shared/before-after-evidence.md`, which is `../../shared/before-after-evidence.md` relative to a
skill file.

Cited by `fix`, for section 6c of its report and the runtime sample of step 0 of its investigation,
and by `verify`, for the paired cases of `--baseline` through `skills/verify/references/baseline-run.md`
and for recording a screen defect through `skills/verify/references/ui-checks.md`, and by
`run-cases`, for recording a failing case through `skills/run-cases/references/execution.md`.

A red test that turns green proves a cause to a reviewer who reads code. It does not show a person
what the server printed before the fix and what it prints now, and that person is usually the one
who asked for the fix. The pair below is that showing. It does not replace the evidence of the cause
a skill already asks for; it sits beside it.

## The pair

One row per changed behaviour: the input, the output on the original code, the output on the
change, in the same form on both sides. A request is compared with a request, a log line with a log
line, a screen with a screen. Two halves in two forms, a failing test beside "479 passed", are not a
pair.

| Case | Input | Before | After |
|------|-------|--------|-------|
| C1 | `GET /users?email=a@example.com` | `url` and `msg` hold the query, email included | `url` holds the path alone |

The table is the summary. Below it, the verbatim output of each case, before then after, in one
code block per case:

```
C1 before: {"level":30,"msg":"GET /users?email=a@example.com","url":"/users?email=a@example.com"}
C1 after:  {"level":30,"msg":"GET /users","url":"/users"}
```

Only fields unrelated to the case may be dropped, and a long string shortened, and the block says
what was dropped. Everything else is as the system printed it: a reader has to tell the system's
output from the run's account of it, and only the verbatim lines let them.

Every summary of the pair carries at least one verbatim pair with it, the summary in the run's chat
message included. Each retelling loses a detail, a field, a second place the value leaked, and the
verbatim lines are what keeps it.

## Controls, status, and a row that cannot run

- **A control.** At least one case that behaves the same on both sides and should: the health check
  that stays unlogged, the valid header that stays kept. Without one the table proves that the
  behaviour changed, not that it is right.
- **Status.** The status of each response is compared too. The same status on both sides is the
  cheapest evidence that a client sees nothing different.
- **A row that cannot run** says so, with the reason: a branch the local stack cannot trigger, a
  defect that shows only on a deployed environment, no running stack at all. The gap is stated,
  never left out.
- **A build or type error** has the compiler's output as its pair: the error before, the clean
  result after.

## Choosing the form

The run proposes the form from where the defect shows, says why, and the person may change it to
text, video, or both. There is no flag for it.

| Shows in | Proposed | Why |
|----------|----------|-----|
| A sequence of steps in a web UI | text, video and a Playwright trace | text describing a flow runs long; a trace holds the DOM, network and console of each step |
| A screen of an app on a device | text and a screen recording | the device rules of `shared/device-sessions.md` already apply |
| A log line, an API response, a header | text: the lines side by side | a video of a terminal cannot be searched |
| Data, a side effect | text: the query and its result | the evidence is the data |

Text is always present, whatever else is chosen: the steps, the test data, the expected and the
actual result, enough for QA to run the case again without the video. A form the run cannot produce
on this machine, a recording with no recorder, falls back to text, and the report says which form
was proposed and why it was not produced.

## Data in the evidence

- **Synthetic values.** A case uses values made for it, `a@example.com`, never a real person's.
  A defect that leaks personal data shows the leak with a synthetic value.
- **Masked before it is written.** Output goes through the mask before it is written anywhere a
  person reads, the report and the chat included: each value of a kind in The data a record must
  not carry in `skills/qa/references/test-run.md`, and each value of a shape the scan of
  `shared/secret-scan.md` finds, is replaced with `<redacted: kind>`, and the run says what it
  redacted, by kind. A session cookie or a bearer token in a response is masked even on the local
  stack.
- **Recording and real data.** On the local stack or a develop environment, recording needs no
  further question. On any other environment, the run asks first whether its data is real and
  whether it may be recorded, and records nothing until the person answers.

## Where media goes

Files that are not text, a video, a trace, a screen recording, and the scripts and raw output a run
keeps beside them, go to `<docs root>/derived/<skill>/<run-id>/media/` by default, `<run-id>` as
Naming in `shared/artifact-paths.md` gives it. Any path git ignores will do; that one is the
default.

1. Before the first file, the run creates `media/.gitignore` holding the single line `*`, with the
   harness's file write, as the run trace does for its own directory in `shared/run-trace.md`. A
   project that commits `docs/derived/` still keeps media out of it.
2. Then `git check-ignore -v` on the exact path of the file about to be written. Only when it passes
   is the file written.
3. Where it fails, nothing is written there: the evidence is text, and the report says why.

The report links the path. A recording is never moved beside a committed record, unlike a
screenshot: its size and what a moving picture can catch keep it at the ignored path. Posting media
to a pull request or an issue is an action past the consent line of `shared/finalize-steps.md`,
taken only when the person asks for it.

## Keeping it

The lines the report needs are copied into it when the run ends, after the mask, since a raw log
left only in a session's scratch space is gone after the next restart. The case script and the
extraction script go beside the media, at the same ignored path, so QA can run them again.
