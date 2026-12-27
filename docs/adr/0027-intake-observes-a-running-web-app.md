---
title: "ADR 0027: atk:intake observes a running web app, and only looks on production"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-27
updated: 2026-12-27
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-27, by instruction to the agent.

# ADR 0027: atk:intake observes a running web app, and only looks on production

Design: `docs/records/design/261227-0122-intake-reads-running-web-app.md`.

## Context

A client asks for a system to be rebuilt "like this one" and has no document of what it does. No skill
of the kit reads a running system for its behaviour. The system is often in production, a client's or a
competitor's, and every skill that reaches a deployed environment refuses production, for good reason:
`atk:run-cases` and `atk:verify --env` create data and sign in with real accounts.

## Decision

- **A source of `atk:intake`, `--observe <url|file|dir>`.** It gives scenarios in the requirement, each
  with a starting state, an action, a visible result, an evidence label and a decision. A scenario
  becomes an acceptance criterion only when the requirement's approver, or someone they named, keeps or
  changes it.
- **Production is looked at, never acted on.** The permission lives in one reference of `atk:intake`,
  which no other skill reads. A control that shows a sign of an effect, or that fits no rule, is not used;
  what it would have shown is `Not observed`, with the person who can answer. On a test copy the run may
  act on data it created.
- **The refusal of the other skills does not change.** The lock threshold and the credential rules, which
  do not depend on the target, move word for word from `shared/environment-safety.md` to a new
  `shared/account-safety.md`, so that a run on production never works from the file that forbids it.
- **People answer for what the kit cannot judge.** A named person at the client agrees before an AI agent
  reads real people's data, on screen or in material. A named person answers for observing a third party's
  system, and confirms before any of its pages is opened, a public one included (question 1 of the
  design). The kit gives no legal conclusion.
- **Material people supply is the fallback** where there is no account or no browser, and the first wave.

## Alternatives rejected

- **Extending `atk:spec`.** A reference document describes our own system, cites our code and is kept
  true. An observed system has no code to cite and stops mattering once ours exists.
- **A new skill.** It isolates the risk best, but gives two files and two approvals for one decision, and
  a description that competes with `atk:intake` for the same request.
- **Material only.** The safest, but nobody can say a result was seen twice. It is kept as the fallback.
- **An exception for looking inside `environment-safety.md`.** The two skills that must refuse would read
  it on every run.
- **Blocking every request that is not a read.** Many systems read through `POST`, some write through
  `GET`, and not every browser automation can do it.

## Consequences

- An agent may now open somebody else's live system. What it may do there rests on instructions and on the
  rights of the account it was given, so a read-only account is asked for first.
- A link with a harmless name can still change something once. The run stops at the first sign and names
  the owner.
- Many scenarios on production will be `Not observed`. A test copy from the client is the better answer.
- `atk:intake` gains `--decide`, for facts and decisions that come after the session.
- `plugins/atk/shared/` grows from 28 to 29 files, and the things an override may not remove from ten to
  eleven.
- One paid trigger measurement of `intake`, `spec`, `verify` and `run-cases` runs in wave 1, before the new
  description ships (question 2 of the design).
- Nothing has been run. Waves 2 and 3 each wait for a trial on a sample app, three passes out of three.
