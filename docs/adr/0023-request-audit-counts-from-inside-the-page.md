---
title: "ADR 0023: atkx:request-audit counts requests from inside the page, with scripts"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-25
updated: 2026-12-25
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-25, by instruction to the agent.

# ADR 0023: atkx:request-audit counts requests from inside the page, with scripts

Design: `docs/records/design/261225-0344-atkx-request-audit.md`

## Context

`atkx:request-audit` says which API requests of a web page are not needed. The answer rests on a count
that has to come out the same twice, on whichever browser tool a harness has, without tokens or ids
passing through the session.

Browser tools list a page's requests, each in its own form, most without times or sizes. The page's
resource timing has both and is read the same way everywhere, but it stops at 250 entries without a
word, is lost with the page, and misses the method, a worker's requests, an open stream, and an answer
sent with `no-store` that the page never reads.

## Decision

- **Resource timing is the first source**, read by JavaScript evaluated in the page. An observer counts,
  so the 250 entries do not limit it, and what was dropped before it came is a number in the read.
- **The browser tool's request list is the second.** It gives the method and what the page cannot see,
  and no page is called quiet until it has been checked.
- **A HAR file the person records is the way without a browser.** A script takes addresses, methods,
  times, sizes and codes from it, and the agent never opens it.
- **Three Node scripts** name, collect, and count and compare, on the terms of ADR 0002. Names are made
  inside the page. A script gives signs; the agent reads the cause in the code.
- **What is missing is printed beside the figure.** A full list, a cleared one, a reload, a page left and
  a missing read each mark the count, and a marked count is never compared, gives no limit, and never
  makes a page look quiet.

## Consequences

- `atkx` has a third skill with scripts. `tests/verify.sh` checks them against a stand-in for a page, and
  a trial against a real browser is run by hand, since CI has none.
- The skill is as good as the harness's browser tool. One that only lists requests gives counts alone.
- `atk` changes in one row of `plugins/atk/skills/help/references/atkx-skills.md`, so the `atkx` release
  is merged first.
- `references/safety.md` keeps a marked copy of the unread-path table, held to its origin by
  `tests/verify.sh`.

## Alternatives rejected

- **The agent counts from the tool's list.** An agent miscounts a long list, and the list brings raw
  addresses into the session.
- **Wrap the page's `fetch`.** It would see more, and it changes what is measured.
- **Ship a browser driver.** One more thing to install, for a capability the harness already has.
- **Raise the browser's limit instead of observing.** It helps only from the moment it is raised, and does
  not say what was lost before.
