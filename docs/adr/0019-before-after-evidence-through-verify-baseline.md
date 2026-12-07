---
title: "ADR 0019: before-and-after runtime evidence through atk:verify --baseline"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-11-30
updated: 2026-12-01
ticket: none
---

Amended on 2026-12-01 by instruction of Lam Ngoc Khuong, because the feature has not been released:
the default ref of `--baseline`, and the trace and login state `atk:run-cases` keeps on a deployed
environment.

# ADR 0019: before-and-after runtime evidence through atk:verify --baseline

## Context

A run of `atk:fix` on a client project proved four logging defects with tests that failed on the
old code and passed on the new one. The person who asked could still not see what the server
printed before the fix and what it prints now. `atk:fix` accepts a red test as its "before", its
report keeps the two halves in sections 3 and 6 in different forms, and `atk:verify` only runs the
working tree. The clean review loop's offer of `atk:verify` was skipped by the run on its own
judgement, and the person learned of it only by asking. A pair produced by hand afterwards, both
commits built and started in turn, took under two minutes of machine time per side and showed all
four defects in the real log. The design is
`docs/records/design/261130-1036-before-after-evidence.md`.

## Decision

- The rules for a before-and-after pair live in a new shared file,
  `plugins/atk/shared/before-after-evidence.md`, read by `atk:fix`, `atk:verify` and
  `atk:run-cases`: the paired table with the verbatim output beside every summary, the evidence form
  proposed from where the defect shows with text always present, controls, synthetic data and the
  mask, media at a path git ignores, and recording on any environment but local or develop only
  after the person says its data may be recorded.
- Every fix report carries a `Before and after` section, and step 1 of `atk:fix` keeps a runtime
  sample of the original code when the symptom is runtime output.
- The clean review loop asks in the chat whether to run `atk:verify`, with `--baseline` preselected
  for a runtime symptom. It never decides on its own not to offer.
- `atk:verify --baseline <ref>` runs the same cases on a temporary worktree at `<ref>`, then on the
  working tree, one after the other, with its questions
  asked once at the start and its cleanup confirmed per side. The default `<ref>` is the commit the
  fix started from, its progress log's `start`, when `atk:fix` asks for the run, and the merge-base
  with the main branch otherwise.
- Two optional profile lines, `Start needs` and `Evidence log`, carry what a baseline run otherwise
  asks for.
- Video and a Playwright trace are recorded when the defect shows on a screen, by `atk:verify` on
  both sides and by `atk:run-cases` for the current state on a deployed environment. There,
  `atk:run-cases` keeps a trace and a saved login state only on the yes of the person who started the
  run, to a question saying they hold the session cookies and any HTTP Basic password; on a no, only
  the video is kept.
- Delivered in three waves: text rules first, then `--baseline`, then recording.

## Consequences

- `atk:verify` gains a flag, with the files `CLAUDE.md` lists for a flag change, and a reference,
  `references/baseline-run.md`.
- `plugins/atk/shared/` gains a file, so `CLAUDE.md`'s table of shared files and
  `docs/system-architecture.md` with its mirror change.
- `atk:fix`'s report grows by one mandatory section; a fix with no runtime output fills it with
  compiler output or a reason.
- A baseline run reproduces a defect on purpose, a vulnerability included, which is why it is local
  only and uses synthetic data.
- Media never enters git: a recording stays at its ignored path, unlike a screenshot, which
  `atk:verify` and `atk:run-cases` keep beside their committed records.
- `shared/environment-safety.md`, then in the references of `atk:run-cases` until ADR 0020 moved it
  to the shared layer, which says a credential is never written
  anywhere, gains one bounded exception for that trace and login state: the ignored media path, on
  that yes, the login state deleted at clean-up.
- `atk:implement`, which shares the clean-loop section, now asks rather than offers, with no option
  preselected.

## Alternatives rejected

- **A new skill, `atk:evidence`.** It would copy or cite every process rule of `atk:verify`, has no
  artifact or approver of its own, and costs the twelve file groups of `CONV-001`.
- **`atk:fix` runs both commits itself.** It would move `## Process management` into a skill that
  starts no long-running process today, and leave a behaviour change from `atk:implement` with no
  way to get the pair.
- **A flag `--evidence` choosing text or video.** Ruled out by the maintainer on 2026-11-30: the run
  proposes the form from where the defect shows, and the person may change it.
- **`--compare <ref>` as the flag's name.** In `atk:verify`, comparing already means the screen
  against the design under `--ui`.
