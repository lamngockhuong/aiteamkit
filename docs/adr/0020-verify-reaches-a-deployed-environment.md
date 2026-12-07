---
title: "ADR 0020: atk:verify reaches a deployed environment under --env"
status: IN REVIEW
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-07
updated: 2026-12-07
ticket: none
---

# ADR 0020: atk:verify reaches a deployed environment under --env

## Context

A developer on a client project had to reproduce a reported defect on the project's shared
development environment, not on the local stack, with a video as evidence: a dialog that reappears
after a reload although its close button was pressed. No skill of the kit carried that run.

- `atk:verify` is the developer's skill, already takes a ticket or a pull request, already pairs a
  before and an after under `--baseline`, and already records a screen defect. It refused every
  target that was not this machine.
- `atk:run-cases` reaches a deployed environment, but it needs an approved cases file from
  `atk:qa`, a test plan, a triage, a scope question and a run record for the QA lead. All of that is
  QA process, not a developer reproducing one ticket, and it refused a ticket given in place of a
  cases file, which was correct.

A dry run on that environment stopped before its first step. The environment was switched off on its
off-hours schedule while the account was still being prepared, and nothing on disk had said when it
was up. The run also met plumbing no rule covered: how a secret reaches the run without passing
through the transcript, an HTTP Basic gate that browser automation reports as
`net::ERR_INVALID_AUTH_CREDENTIALS` rather than a `401`, a database write only a person could make,
a `pkill -f` pattern that stopped the run's own shell, and a video that should leave out the login.
None of these came from a safety rule being wrong.

## Decision

- **One safety file, two readers.** The rules a run on a deployed environment obeys move from the
  references of `atk:run-cases` to `plugins/atk/shared/environment-safety.md`, worded for any such
  run. Production and the local stack stay refused, no data the run did not create is changed, no
  wrong credential is submitted, the lock threshold and the credential rules hold. Where a
  consequence differs by skill, the rule stays in the shared file and names each reader's
  consequence beside it. `atk:run-cases` behaves as before.
- **The rules the dry run found missing join that file**, each a requirement or a route and none a
  permission: a local form that records nothing as the first route for credentials, the HTTP Basic
  gate set in the browser context and its error read as the gate, the availability window asked
  with the target, the hand-off of a step only a person can take, with a read-before-write backup
  and a restore statement for a write, and the outcome `blocked: environment unavailable`.
- **`atk:verify --env <name|url>`** checks or reproduces one ticket on a deployed environment that
  is not production. The target is a test plan's `Environments` row or, without one, the name,
  kind, URL and owner the person gives. Under the flag the skill is Required-soft, starts nothing,
  writes no fixture and runs no round of fix and retry. A side effect is asserted only through read
  access the person grants. The case as run is quoted from the ticket, and the delivered video is
  cut to the reproduction. What the run started is stopped by its recorded PID. The output is a
  verification report, never a run record. `--env --baseline <earlier report>` pairs a deployed
  reproduction with the run after the fix is deployed. The procedure is
  `plugins/atk/skills/verify/references/deployed-env.md`.
- **The boundary is the cases file and the record, not the environment.** `atk:run-cases` executes
  an approved cases file and writes a run record for the QA lead; `atk:verify` checks or reproduces
  one ticket, on the local stack or under `--env`, for a developer. Every place that stated the old
  boundary now states this one.
- **`atk:fix` reproduces a deployed-only defect through `atk:verify --env`**, offered and never run
  on its own judgement, and still starts nothing itself.

## Alternatives considered

- **Loosening `atk:run-cases`** to accept a ticket without a cases file, a test plan or a run
  record. Rejected by Lam Ngoc Khuong on 2026-12-04: it would make the QA skill write results nobody
  agreed to test for, and blur the record the QA lead approves.
- **A copy of the safety rules inside `atk:verify`.** Rejected: two copies of a refusal drift, and
  the one a later edit softens is the one nobody compares.
- **A new skill for deployed reproductions.** Rejected: it would repeat `atk:verify`'s report, its
  `--baseline` pair and its screen recording, for one flag's worth of difference.

## Consequences

- `plugins/atk/shared/` grows from 23 to 24 files; `CLAUDE.md`, both `system-architecture.md`
  documents, both codebase summaries and `tests/verify.sh` follow.
- ADR 0019, which cited the old path, now cites the shared one and names this ADR as what moved it.
- `atk:verify` gains a flag, a reference, and a second profile group: Required without `--env`,
  Required-soft with it, as `plugins/atk/shared/project-profile.md` states.
- `atk:run-cases` gains a stop for a ticket given in place of a cases file, naming
  `atk:verify <ticket> --env`, and otherwise behaves as before.
- `atk:run-cases` stays the only skill that stops for a missing automation; `atk:verify --env`
  without browser automation runs its request cases and lists the screen cases as not verified.
- A deployed reproduction has not yet run end to end: the dry run stopped before its first step. Its
  central path, the assertion after the close button, the reload and the cut video, is unproven
  until a real run on a development environment.
