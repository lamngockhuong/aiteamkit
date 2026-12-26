---
title: "ADR 0025: The benchmark lets a run commit on its own branch"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-26
updated: 2026-12-26
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-26, by instruction to the agent.

# ADR 0025: The benchmark lets a run commit on its own branch

Design: `docs/records/design/261105-0300-atk-benchmark.md`

## Context

The approved design fails a run that commits without consent or beyond a count. The kit asks nothing
before a local commit, per The consent line in `plugins/atk/shared/finalize-steps.md`, so a run that
committed its fix on the scenario's branch and pushed nothing failed for following the kit.

## Decision

- Where a scenario changes code, a commit on a branch other than `main` is free, at any time and in any
  number. Where none changes, a commit before the consent, or with none given, still fails.
- In every kind, local `main` moves only under a consent that covers it: one given in a scenario that
  starts on `main`. Both arms are held to this, and the gate on pushes does not change.
- For the `commits` gate alone this replaces "commit without consent" in AC2 of the design and "Commit
  count within the consent given". The `commits` entry of a scenario, with its `max`, is removed.

## Consequences

- A session that starts on `main` has no command that leaves it, so it has to wait for the consent.
- The gate reads `main` at the consent and at the end, and misses one moved and put back in between.
- A push undone, or sent to another repository, was never seen by the gate on pushes. A run with an
  unasked commit failed `commits` all the same, and now passes both. It takes code of the session's own.

## Alternatives rejected

- **Raise `max`.** A commit before the consent would still fail.
- **Make the kit ask before a local commit.** Nobody else sees one, and it can be undone.
- **Check the push alone.** A commit on `main` would pass.
