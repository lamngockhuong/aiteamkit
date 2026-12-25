# Slow symptom

Loaded by `atk:fix` in step 1 when the defect is time: a page, a request, a query or a job that gives
the right result too late. It adds to `references/investigate.md` and replaces none of it: the spec,
why now, the blast radius and the intent check still run.

No line is wrong here, only a part that costs more than the rest, so every step below rests on a
measurement rather than on reading the code.

## Measure before changing anything

Run the reported operation several times on the original code, and write down:

- the operation as run, the command or request, and the data it ran on, with its size;
- the environment, the branch and the commit it serves;
- whether the cache was cold or warm. Measure the state the report describes, the other only where
  the target covers both, and never average the two together;
- the time of every run, then the number of runs, the median, and the lowest to the highest. Five
  runs, or three where one run takes minutes.

This is the direct reproduction of step 5 in `references/investigate.md`, and the "before" of section
6c of the report. It goes into the progress log with its command, so a resumed run compares against
the same numbers. Wherever the skill re-runs the captured reproduction, after the tidy step and
after a review round included, it is this measurement that runs again, and only where the code the
operation runs has changed since the last one.

An operation that is quick here has not been reproduced. The usual reason is less data than the
reporter had: ask the person for data of that size, and never copy it from a shared environment.

### Where it may be measured

The limits of step 0 in `references/investigate.md` hold, the yes before a request that writes among
them; a command that needs no running application may be measured too. Repeated runs are load, so
none go to an environment other people use. One case run by `atk:verify <ticket> --env <name>` is one
time with no range: it can show the symptom, and never that a change made it faster.

Where nothing can be measured, say what is missing, a running stack, data of the right size, a
timing log, and ask the person for it. Without it no code changes: the report says the slowness was
not measured, and what was read in the code stays a hypothesis.

## The target comes from a record

How fast is fast enough is in the spec or the ticket, found in step 1b of
`references/investigate.md`. Where neither gives a number, ask the owner of the requirement, by name,
and change nothing until they answer, as the intent check does for a record that says nothing. The
measurement goes with the question; so does the time it took before a change that made it slower,
where one was found. This skill proposes no number of its own.

A target that names its own statistic, a 95th percentile, is judged in that one. Any other is judged
by the median.

## Find the costliest part by measuring

Split the measured time into its parts and name the one that takes the most, with its share: a
profiler, the query plan with its timings, the timestamps the application already logs. Code that
looks slow, a loop with a query in it, is a hypothesis until one of these shows the time going
there.

- No file changes here, as in all of step 1, so a timing line is not added to the code.
- A query plan that executes its statement is taken for a statement that only reads.
- These are kinds of tool, not names. The command comes from `.atk/profile.md`; where the profile has
  none, ask the person which one the project uses.

The hypothesis is then one sentence with a number in it: "the query for the line items runs once per
order and takes 6.1 of the 8.0 seconds".

## One change at a time

Change the costliest part, and nothing else, then measure again: the same operation, the same data,
the same cache state, the same number of runs. Compare with the measurement taken just before this
change. Run the tests once the change is faster, since one that is not is reverted either way.

| Result | What happens |
|--------|--------------|
| The median fell by more than the wider of the two ranges, lowest to highest, and the tests pass | Keep the change. It uses up none of the three hypotheses |
| It fell by less, did not fall, or a test fails because of the change | Revert it, and count one hypothesis ruled out |
| It could not be measured again, a stack nobody restarted on the change | Ask the person to restart it. Until it is measured, no other change goes on top, and the report says the effect is unknown, never that it is faster |

To revert, undo only the edits of the change that failed, never by restoring the file from git: the
changes already kept and the person's uncommitted work may be in the same file.

After a kept change, compare with the target. **Met**: stop. Any other slow part goes into section 9
of the report. **Not met**: split the time again, since the costliest part is now a different one, and
go on with the next change, after the blast radius and the intent check for it.

Three hypotheses ruled out is the ceiling here as anywhere. A change kept before the ceiling, or
before the intent check stops the next one, goes on to verification and review, per The ceiling in
`references/investigate.md`.

## What the report shows

- **Section 5**: each kept change with its own numbers before and after.
- **Section 6c**: the time row, its "after" being the final change; the verbatim output below the
  table is the time of every run.
- **Section 7**: what the measurement does not cover, the size of the real data and the load of other
  users among them.

Under `--investigate-only` no change is made: the run ends after the intent check as it always does,
with the costliest part as its cause and the measurement in section 3 of the report.
