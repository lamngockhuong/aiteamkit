# UI checks

Loaded by `atk:verify` under `--ui`, and for Recording a screen defect below on any run whose
defect shows on a screen, after the application is up and while the runtime assertions in
`references/runtime-checks.md` are being made. It adds one question to the run: does the screen match
what was designed, and does it stay matched when the window is not the size the developer had open.

The loop does not change. Same start, same ceiling of three rounds, same escalation by name, same
cleanup. Only the assertion changes.

## What to compare against

In this order, first one that exists:

1. The design, wherever the `Docs` section of `.atk/profile.md` says designs live.
2. The acceptance criteria, when they describe the screen in words.
3. The screen as it was before the change, captured from the branch point.

Nothing in the list is "how it looks to me". A UI verification with no reference is a person saying
the screen looked fine, which the report should then say in exactly those words rather than dressing
it as a comparison.

Where no design exists, say so and verify what can be verified: the states below, the console, and
the behaviour. A missing design is a finding for the person who owns the screen, not a reason to
report a pass.

## Widths

Check at the widths the project actually supports, which the design or the conventions document
names. Where nothing names them, check three and say that the choice was the skill's: a narrow phone
width, a tablet width, and a wide desktop width.

On a device client, the screen size is the run's one confirmed device, in place of the three
widths. Any other device the design, or the Compatibility section of the test plan, names is listed
in Not verified; where neither names one, say that the choice of device was the skill's.

The widths are checked for the same screen in the same state. Changing the data between widths turns
a layout comparison into two unrelated screenshots.

## States, not just the screen

A screen has states, and the one that gets checked is almost always the one with comfortable data in
it. Capture each state the case involves:

- Loading, for anything that fetches.
- Empty, with no rows. This is the state most often missing from the design and most often broken.
- Populated, with realistic data, including a long string in the field that is always short in the
  mock.
- Error, the state the screen shows when the request fails.

A state that the design does not cover is reported as uncovered, with the screenshot, and goes to
whoever owns the design.

## What counts as a difference

| Counts | Does not count |
|--------|----------------|
| An element missing, or present that should not be | A rendering difference between the design tool and the browser, in antialiasing or in font hinting |
| Wrong text, wrong label, wrong number, wrong currency or date format | A sub-pixel offset that no measurement in the design specifies |
| Wrong order of elements, or wrong grouping | A colour that matches the token but not the exported image |
| Spacing or size that contradicts a value the design states | Spacing the design never specified, where the result is consistent with the rest of the screen |
| Content clipped, overlapping, or pushed off screen at any checked width | A scrollbar appearing at a width where the content is genuinely longer |
| An interactive element unreachable by keyboard, or with no visible focus state | The exact shape of the focus ring, where the design does not state it |
| A state that renders nothing at all | An animation timing difference |

The right-hand column exists because a UI report full of one-pixel findings gets skimmed, and the
element that is actually missing gets skimmed along with it. When a difference is judged not to count,
that judgement is the skill's and the report says so, so a person can disagree with it.

## The console

Capture console output for the whole session, and read it as an assertion rather than as background
noise.

Report every error. Report warnings that name the change's own components or requests. A framework
deprecation warning that predates the change is noted once as pre-existing, confirmed by loading the
screen from the branch point rather than assumed, and then left alone.

A failed network request in the console is a finding even when the screen looks correct. It usually
means a fallback rendered, and the fallback is what was verified.

## Interaction

Where the case is a flow rather than a screen, walk it: the real clicks, the real typing, the real
submission, or on a device the real taps, typing and swipes through the harness's device
automation. Then assert the side effect through `references/runtime-checks.md` like any other case. A
flow that ends with the screen saying it worked has verified the message, not the outcome.

## Evidence

Screenshots go in the directory `shared/artifact-paths.md` names for them, which sits beside the
report and carries the same slug. One file per screen per width per state, named so that a reader can
tell which is which without opening it.

On a device, a screenshot and an element list copied into the report follow every rule of
Screenshots and element lists in `shared/device-sessions.md`, what is not the app kept out and the
person's confirmation before anything links them, whether or not the run is under `--ui`.

A UI finding is a screenshot plus a sentence. The sentence says what the difference is and which
reference it is measured against. A screenshot with no sentence makes the reader do the comparison
again; a sentence with no screenshot makes them take it on trust.

## Recording a screen defect

When the defect shows as a sequence of steps on a screen, the run proposes recording it, per
Choosing the form in `shared/before-after-evidence.md`: text and a video and a Playwright trace in a
browser, text and a screen recording on a device, with the reason. The person may keep text alone.
Text is written whatever else is recorded: the steps, the test data, the expected and the actual
result.

- **How it is recorded.** Through the harness's browser automation when it can record video and a
  trace; otherwise through the project's own Playwright, where the project has it, with `video` and
  `trace` turned on for a script written at the run's media path. Neither present: the run asks
  before installing anything, and on a no falls back to text, with the reason in the report. The
  automation is named by what it does, never by the plugin or server that supplies it, per
  `shared/host-capabilities.md`.
- **Only the reproduction.** Login and setup run before the recording starts, from a saved login
  state where the tool has one. That state is a login on disk: it is written at the run's media
  path, under its ignore file, deleted in step 5 of `SKILL.md` with the processes, on any stop too,
  and the report says it was.
- **Checked before it is linked.** The person watches each video or screen recording and confirms
  it carries none of the kinds in The data a record must not carry, before the report links it; one
  not confirmed is deleted and the report says so. A trace is a network capture and is linked only
  marked `unchecked`, per `shared/before-after-evidence.md`.
- **A defect that did not show.** A timing defect may not appear in the recording. It is written as
  recorded with the defect absent, with the number of attempts, never dropped in silence.
- **On a device.** The screen recording takes the confirmed serial on every command, and follows
  Screenshots and element lists in `shared/device-sessions.md`, which covers a recording as it
  covers a screenshot.
- **Under `--baseline`.** Both sides are recorded the same way, and the report links the two side by
  side.
- **Under `--env`.** On a deployed environment, whether video can be recorded is settled at step 1,
  before the run, and the recording question is asked on any kind but `development`. A trace and a
  saved login state are written only on the yes to the trace question of step 1 of
  `references/deployed-env.md`; on a no, the login runs inside the client session and nothing of it
  is saved. The delivered
  video is cut to the reproduction at the points the run's own signals give, and the uncut one stays
  at the media path until the person confirms the cut, per step 3 of `references/deployed-env.md`.
- **Where it goes, and who sees it.** The media path of `shared/before-after-evidence.md`, never
  beside the committed record, unlike a screenshot. The report links it. When attaching a trace to a
  pull request or an issue is asked about, the question says a trace holds the network log of every
  request, session cookies and authorization headers included, so the person decides knowing it;
  nothing is attached without that yes.
