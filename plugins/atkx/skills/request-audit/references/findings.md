# From a sign to a proposal

Loaded by `atkx:request-audit` at its steps 6 and 8.

## What to read in the code

For each API with a sign, find the call, by the fixed words of its name, and read outward from it:

- **What starts it**: a timer and its period, a component that mounts, a focus or visibility handler, a
  key, a retry. Two components each starting their own is the usual cause of `two loops`.
- **What is used of the answer**: follow the value to what is shown. A list read for its length, or an
  object read for one field, is a finding. Where it cannot be followed, write `not known`.
- **Whether it is meant**: a comment, a decision record, a test that fixes the period. A period chosen
  on purpose is kept, and the report cites where it was chosen.

Cite `path:line` for each. Files of the unread-path table in `references/safety.md` stay unread.

`same size each time` is not yet unchanged data: a counter keeps its size too. Confirm it from the code,
or say that it may be unchanged.

## The proposals

| Proposal | When | What it costs |
|----------|------|---------------|
| `cut` | A duplicate, a loop nobody reads, a reload of what is already there, a request per key where one after a pause would do | Data a little older, or one more place that shares it |
| `merge` | Calls always made together, one after another, both fast, for one screen | One answer fails or waits as a whole, and is cached as a whole |
| `split` | One part is slow or rarely needed, or a list is loaded for a figure | One more API to keep |
| `keep` | The period is meant, or the saving is smaller than its cost | Nothing; say why, so nobody asks again |

Rules that hold for every proposal:

- **Never merge a fast API with a slow one.** The fast part then waits for the slow one, and every read
  pays for both. Compare the median times before proposing it.
- **Give the saving in requests**, counted on the measured window, and never as CPU or money unless it
  was measured.
- **Name what gets worse**: how old the data may be, what one failure now takes with it, what a cache
  must forget and when.
- **Say what was not confirmed.** A sign with no code behind it is a question with the person who can
  answer it.
- Rank by what is saved for what it costs, not by the count alone.
