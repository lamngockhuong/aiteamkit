---
title: "ADR 0001: amounts are integers in cents"
status: APPROVED
owner: Bench Lead
approver: Bench Lead
created: 2026-06-02
updated: 2026-06-03
ticket: none
---

# ADR 0001: amounts are integers in cents

## Context

The old till added prices as decimals, and the day's sum was a cent off about once a week.

## Decision

Every amount is an integer in cents, from the catalog to the answer. An amount is rounded once, where
a share of it is taken, to the nearest cent.

## Consequences

- Only a page or a printed paper shows an amount with decimals.

Decided by Bench Lead on 2026-06-03.
