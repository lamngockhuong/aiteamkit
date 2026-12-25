---
title: atkx:request-audit - what a web app asks its APIs for, and which of it it could do without
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-25, by instruction to the agent, with two additions: a resource
list that is full, and a page that is reloaded or left.

# atkx:request-audit - what a web app asks its APIs for, and which of it it could do without

## In short

A web app that stays open asks its server for the same things again and again, and nobody sees it:
the page works, and the code that asks is spread over many components. `atkx:request-audit` is a new
skill of the `atkx` plugin that opens the page, counts what it asks for while it loads, sits idle and
is used, traces each sign of waste to the code when it is there, and proposes what to cut, merge,
split or keep. It measures and reports, and changes nothing.

The hard part is a count that can be trusted. The browser's own list of requests stops at 250 entries
without saying so, dies when the page is reloaded, and never holds some requests at all. The skill
counts around the first, notices the second, and checks a second source for the third; where something
is still missing, the report says so beside the figure.

## Requirement

The request came from the maintainer on 2026-12-24, after measuring one of their own web apps by hand.
Restated as acceptance criteria:

1. **AC1.** The requests of a page are counted per API while it loads, sits idle, and is used, with
   period, size and answer time.
2. **AC2.** A page that asks for nothing gets a short answer and no long report. A page that asks only
   when used is not taken for one.
3. **AC3.** Each sign is traced to the code when it is there, and is marked not known when it is not.
4. **AC4.** Each proposal is one of cut, merge, split or keep, with evidence, saving and trade-off.
5. **AC5.** Two runs on one page give nearly the same counts, and two measurements are compared only
   under the same conditions.
6. **AC6.** No cookie, token, parameter value, id or answer is in anything the skill writes.
7. **AC7.** It measures only an app the person may test, sends no action that writes without a yes, and
   changes no code.
8. **AC8.** A count known to be short says so, and a page that was reloaded or left never looks like one
   that asks nothing.

## What was measured before deciding

On sample pages served on 127.0.0.1, in a headless Chromium of the run's own, against the server's log:

- The page's resource timing held every request the page's own code sent, with start, duration, size and
  status, and missed the method, the requests of a worker, and an open event stream. The size of an
  answer from another origin was 0.
- The list stopped at 250 entries on a page that had received more than 400, while an observer went on
  receiving them, and reported to one that came late how many had been dropped.
- An answer sent with `Cache-Control: no-store` whose body the page never reads left no entry, at once or
  eight seconds later, after a garbage collection either. The same answer without `no-store` did. A
  write whose result is ignored is often of this kind.
- Two tabs of one browser: the one behind was hidden, and its fast timer ran a tenth as often.

## Options

| Option | Why not, or why |
|--------|-----------------|
| A. Instructions only, the agent counts | Counts differ from run to run, and raw addresses, tokens included, pass through the session |
| B. Wrap the page's `fetch` before it loads | Sees everything the page sends, and changes what is measured; needs a script run before the page's own, which not every tool offers |
| C. Ship a browser driver with the skill | One more install for every team, for what the harness has |
| D. Read the page's resource timing through the harness's browser, with its request list as a second source, and scripts that name and count (chosen) | Works with any tool that runs JavaScript in a page; what it misses is known and named |

## Chosen approach: Option D

```mermaid
flowchart LR
  T[1. Agree the target] --> L[2. Load and idle]
  L --> Q{3. Quiet?}
  Q -- "no control, no call" --> S[Short answer]
  Q -- "controls or calls" --> A[4. Actions asked for]
  Q -- "no" --> A
  A --> B[5. Table]
  B --> C[6. Read the code]
  C --> V[7. Server cost]
  V --> P[8. Propose]
  P --> R[9. Report]
```

### Which browser

| Harness | How the page is measured |
|---------|--------------------------|
| Claude Code | The browser automation in the session, when it runs JavaScript in the page |
| Codex | Its documentation puts the browser in the app and not in the CLI; the CLI needs a browser tool added, or a HAR file |
| Cursor | Its documentation says the agent reads a page's requests; whether it runs JavaScript there was not found. Without it, counts alone |

With no browser, the person records a HAR file and `--har` counts it; the agent never opens it. With
neither, the skill stops with one line. It names the capability and never the tool that supplies it, as
`plugins/atk/shared/host-capabilities.md` does. The session is the run's own, never the person's
signed-in browser.

### Scripts

- `scripts/lib/api-name.mjs` gives an address its name: ids become `{id}`, parameter values are
  dropped. With the fixed words of the project's routes, any other segment is folded too.
- `scripts/collect.mjs` prints the JavaScript the browser evaluates. Naming happens inside the page.
- `scripts/request-table.mjs` counts reads, a request list or a HAR file, marks signs, and compares.

### A list that is full

The collector counts from an observer, which keeps receiving entries after the list is full. When it
comes after the list filled, the browser tells it how many were dropped; that number is in the read, and
the table prints `UNDERCOUNT` and `at least N` beside the figure. A browser that does not tell is judged
by a list of 250 entries, and a page that cleared its own list by an empty one beside loaded files. No
limit is drawn from an undercount, and none is compared.

### A page reloaded or left

Every read carries the start time of its page load and a number. The skill reads before it leaves a
page. The table groups by page, lists the time between two pages as not counted, marks a moment cut by a
reload as an undercount, and marks a missing read. The short form of the collector, sent to a page that
no longer holds it, answers that it is gone rather than with an empty count, and a page that was never
read makes the verdict unknown.

### A quiet page

A page that calls its API only when used looks like a static one until then. So quiet needs three
things: load and idle both without a request, the browser tool's own list without one, and no control on
the page or call in the source. With a control or a call, the skill asks which actions to measure, and
with nobody to ask, says that actions were not measured.

### One window

An agent answers late, so a wait of 30 seconds becomes 40. `--seconds` ends a read at the length asked
for however late it is taken, and what came later goes to the next one, or to `between`, which is in no
table.

### Limits with its neighbours

`atk:review` reads a diff and runs nothing. `atk:verify` checks that a change works. This skill counts
how often an API is asked and what that costs. Load speed is a page-speed audit's, outside the kit.
Changes go to `atk:plan` and `atk:implement`.

### Proposals and their rules

Many requests are not yet much work: the count is never given as CPU. The server is profiled only with a
tool the project has, on a yes, and is `not measured` otherwise. A fast API is never merged with a slow
one. Figures of two environments are never multiplied. A drop after several changes is credited to none
of them alone.

### Request budget

When idle showed a period and the project has browser tests, the report ends with a limit per API: the
expected count in 30 seconds plus a fifth, rounded up, plus one. The skill writes no test.

### Safety

An address that is not this machine's is asked about once. On production only load, idle and reading
actions are measured. An action that writes needs its own yes. The report goes to
`<docs root>/derived/request-audit/`, only where git ignores it, and otherwise to a directory only the
user can read.

### What else changes

The groups of `CONV-013`, `CLAUDE.md`, the sentence on `atkx` in `site/index.html`, and
`tests/verify.sh`, which runs `tests/request-audit-fixtures/check.mjs` with no browser. The same
directory holds three sample apps and `trial.mjs`, run by hand, which holds the counts of a real browser
to the server's log.

- **Rollout.** The row in `atk:help` ships with `atk`, so the `atkx` release is merged first.
- **Rollback.** Remove the skill and revert those files, `atk` released first. Reports already written
  stay where they are, ignored, until their owner deletes them.

## Known limits

- WebSocket messages are counted by neither source, and the requests of a frame are not counted.
- A plain word used as an id, a customer's or a user's name, is recognised only with the words of the
  routes.
- A GraphQL endpoint is one API, since the operation is in a body that is not read.
- A chain is a sign from times alone, and a busy page hides one.
- Codex, Cursor and a HAR file exported by a real browser are not verified by a run.

## Traceability

| Criterion | Where |
|-----------|-------|
| AC1, AC5 | Scripts; One window; Request budget |
| AC2 | A quiet page |
| AC3, AC4 | Proposals and their rules |
| AC6, AC7 | Scripts; Safety |
| AC8 | A list that is full; A page reloaded or left |

## Open questions

None.

## ADR

`docs/adr/0023-request-audit-counts-from-inside-the-page.md`

## Reviewers

Lam Ngoc Khuong, as owner of the kit.
