---
title: "ADR 0022: Reference documents cite declarations, not lines"
status: APPROVED
owner: Lam Ngoc Khuong
approver: Lam Ngoc Khuong
created: 2026-12-22
updated: 2026-12-22
ticket: none
---

Approved by Lam Ngoc Khuong on 2026-12-22, by instruction to the agent.

# ADR 0022: Reference documents cite declarations, not lines

## Context

`atk:spec` wrote the reference documents of the `api`, `db`, `feature` and `screen` kinds citing the
code as `path:line`. On a project that used the skill, about a quarter of the 3,929
`path:line` citations that could be checked in those documents pointed at the wrong line six days
after they were written. Nothing in what the documents said had gone wrong: every edit above a cited
line had moved the line under it, and the citation stayed where it was.

A line number is right in a record of one moment, a review, a fix report, a drift report, a plan,
because that record is read against the commit it names. A reference document is read against the
code as it is today and updated in place for as long as the code lives, so its citations have to
survive edits that do not change what it says.

The project kept a convention that held up there: cite a declaration by name. `atkx:doc-audit`
could not read that form: its `cite-check.mjs` skipped a `path#name` in backticks, and its ranking
put documents with few line citations first, so a document written to the convention would have
been ranked as poorly cited.

## Decision

- A reference document cites a declaration, `path#name`, with `path#Type.name` for a method or a
  field and a heading's anchor for a Markdown file. `#name` straight after another citation cites
  the same file. `path` alone cites what no declaration holds, the comment at the head of a file or
  code at file level. A run of adjacent declarations is cited by its first name. No citation carries
  a line number. `shared/spec-docs.md` holds the rule, with how code that has no declaration name of
  its own is cited: a SQL migration by the object it creates or alters, a configuration file by its
  key path, a route table at file level by its path alone.
- Every write of a document, `--sync` included, converts every `path:line` left in it, across the
  whole document. Each citation is read at the commit `git blame` names for the document line that
  holds it, not at the commit that last changed the document, since a later edit may have left
  other citations as they were and already wrong. The declaration found there is checked against the
  sentence that cites it, because a line can have been wrong on the day it was written; where it
  does not match, the right declaration is looked for in the code, and where none is found the
  citation is listed in the run summary rather than guessed. The conversion changes no promise, so
  it leaves `status` as it is.
- `--check` reports a citation whose path or name no longer resolves as `stale citation`, `minor`,
  and still checks the item by what it says: a renamed declaration moves an address, not a
  behaviour, so it is never drift. A `path:line` still in a document is a `rule breach`, `minor`.
- `cite-check.mjs` reads `path#name` and a following `#name`, checks that the name is in the file,
  reports `name-missing` when it is not, and counts `withName` beside `withLine`. The ranking puts
  documents with few precise citations first, a line or a name.
- Line citations stay where they belong: every record of one moment, the findings of a drift report
  among them, keeps `path:line`.

## Alternatives rejected

- **Keep `path:line` and refresh the lines on every sync.** A sync touches only what its change
  touched, so lines in the rest of a document go on rotting; and a whole-document refresh on every
  write is the unreviewable rewrite the sync scope exists to prevent.
- **Cite the path alone.** It survives every edit, and leaves a reader searching a long file for the
  code a sentence means; a name is as stable and still precise.
- **Convert from the commit that last changed the document.** Simpler, and wrong for exactly the
  citations a later edit did not touch, which may already have been stale at that commit.
- **Leave `cite-check.mjs` as it was and say so.** Its ranking would then put the documents that
  follow the rule first in line for a full audit, as if their citations had rotted.

## Consequences

- A reference document of any project moves off line citations the first time it is written after
  this change, with nobody asked to convert it by hand, and the summary names what could not be
  converted.
- A document under a project's own shape follows the same form, since the rule is one of Rules that
  hold under any shape.
- A citation now carries a code name while the prose of a template still names public things only;
  the templates say which is which.
- `doc-audit` reports a dead heading anchor in a Markdown link as `name-missing`, which it used to
  count as resolved.
