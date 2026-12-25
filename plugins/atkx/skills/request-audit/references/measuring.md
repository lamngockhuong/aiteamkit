# Measuring

Loaded by `atkx:request-audit` at its steps 2, 4 and 5. How a page is read, what each way of reading
misses, and how the table is made.

## Which way

Use the harness's browser automation, whatever supplies it, found in what the harness lists now. Where
several are listed, use the one the person names, or one that can open a session of its own.

1. **It runs JavaScript in the page.** The way below; every figure.
2. **It only lists requests.** Save its list at the start and at the end of the window, and count the
   requests added between them: `request-table.mjs --since <first> --network <second> --moment idle
   --seconds 30 --page <url>`; for `load`, the first list alone. Ask the tool for script requests only (`xhr`, `fetch`, `eventsource`). There is no
   time, size or period, and the report says so.
3. **Neither.** Ask the person for a HAR file: the browser's developer tools, Network tab, "Preserve
   log" on, open the page, wait 30 seconds, export. One file per moment. Never open it: it can hold
   cookies and answers. `request-table.mjs --har <file> --moment idle --seconds 30` reads addresses,
   methods, times, sizes and codes from it and prints names and figures only.

## One read

`node <this skill>/scripts/collect.mjs --moment <moment>` prints the JavaScript; pass it whole to the
tool's evaluate function. A moment is `load`, `idle`, `action:<name>`, or `between`. The page then holds the
collector, so later reads use the short form, `--again`.

- **Fix the window**: `--seconds 5` for `load`, `--seconds 30` for `idle`. The read ends that long after
  the one before it, however late it is taken, and what came later goes to the next read. Without it a
  window is as long as the agent was slow, and two runs do not compare. Taken early, the read is short:
  wait first.
- **Let the tool save the result** to `reads/<n>.json` in the run's directory, when it can write there.
  When it cannot, write the result down exactly as returned: the read carries a sum, and the table
  refuses one that was changed or cut.
- **Give the words of the routes** when the source is there: `--words api,orders,items`, every fixed
  path segment of the project's route declarations. Any other segment becomes `{id}`. Without them a
  segment is judged by its shape, so a customer or user name in a path can stay in the table; look for
  one before anything is written, and measure again with `--words` when there is one.

## The order of a run

1. Open the page in a session of this run's own, at one fixed window size. When it asks for a sign-in,
   the person signs in there; the run never types a credential.
2. Wait until it has settled, at least five seconds, and read `load`. A page that takes longer gets a
   longer window, the same one in every run.
3. Leave it alone for 30 seconds, longer when the source holds a longer timer, and read `idle`. Keep
   it in front: a hidden page asks less, and the read says when it was hidden.
4. For each action: read `between` just before, which takes what was asked since the last moment and is in
   no table, so none of it is counted with the action; do the action once,
   wait until it has settled, and read `action:<name>`. Give the table the number of keys or presses
   as `--steps action:<name>=<n>`.
5. **Before leaving a page**, by a link, a form, a reload or an address, read it and save the tool's
   request list. The page's list is gone once it is left.
6. On the new page send the full form again, as `load`. Never the short form alone: on a page that
   does not hold the collector it answers `{ "reinstall": true }`, which counts nothing. Save that
   answer too; the table then knows a page was lost.

An app of one page that changes its address without loading keeps the collector, and its reads go on.

## Coming back to the tab

An action like any other, `action:return-to-tab`: open another page in the same window, wait, and
come back. It counts only when the read says the page was hidden; where the tool keeps every page
visible, write `not measured`.

## What can be missing, and how it shows

| What | How it is handled |
|------|-------------------|
| The browser keeps 250 entries for a page, images and scripts included, and drops the rest in silence | The collector counts from an observer, which goes on after the list is full. What was dropped before it came is a number in the read, and the moment is an `UNDERCOUNT`. Read `load` early, or load the page again and read sooner |
| The list goes with the page, on a reload or a new page | Each read names its page load. The table lists the time between two pages under `Not counted`, marks a moment cut by a reload as an `UNDERCOUNT`, and refuses to call a page never read quiet |
| The page clears its own list | An empty list on a page that loaded files is an `UNDERCOUNT` |
| Requests of a worker, an open stream, and an answer sent with `no-store` that the page never reads, which a write often is | The page never sees them. The browser tool's list does: save it before leaving each page and pass every file with `--network`, and `--page <url>`. The table names what only the list saw |
| WebSocket messages | Counted by neither. Say so when the source or the list shows a socket |
| The method | From the tool's list or the code; the page does not know it |
| The size of an answer from another origin | `not measured`, unless that server allows it to be read |
| A redirect, and the browser's own preflight | One request here, two on the server |

Saving the list matters most for a quiet page: the table never says a page asks nothing until the list
has been checked.

When the tool can only print its list into the session, the list holds raw addresses, tokens
included. Do not ask for it on a page that carries one; write `not measured` for the method instead.

## The table

```
node <this skill>/scripts/request-table.mjs reads/*.json --network reads/list-1.txt --page <url> \
  --condition environment=local --condition data="40 orders" --out result.json
```

The scripts record the browser, the window size and whether the page was visible. Everything else that
moves a count is a `--condition`: the environment, the amount of data, the role signed in, the version
measured, any setting that changes a refresh period. A later comparison is only as good as this list.

| Sign | What the figures show |
|------|-----------------------|
| `repeats`, `repeats unevenly` | Asked at least three times while nothing happened, on a steady period or not |
| `two loops` | Two steady timers on one API |
| `same size each time` | Every answer had one size, so its content may never have changed |
| `same address asked again` | The very same address, more than once in one moment |
| `N addresses of one API` | One request per item, perhaps |
| `N requests for M steps` | One request per key or press, perhaps |
| One after another | Each request left as another ended. Two that end together cannot be told apart, and a busy page hides a chain, so its absence proves nothing |

A single measurement is one sample. When a figure decides a proposal, measure twice: counts within one
request or a fifth of each other are the same.

## Comparing

`request-table.mjs --compare <before> <after>` refuses when a condition, a moment or the window differs,
or when either side is an undercount. A refusal is reported, never worked around by dropping the
condition.
