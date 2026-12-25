// The lines the runner prints while it works, so a run of many minutes never reads as one that hangs.
// Plain lines on standard error, one write each, every line opening with the run it belongs to, so two
// runs side by side stay readable, in a file too. A line carries names, counts, times and costs only,
// never a prompt or an answer; the one free text is a run's error, which the caller masked.

import { stripVTControlCharacters } from 'node:util';

// How often a call still going says so.
const STILL_EVERY_MS = 60_000;

export const count = (n, what) => `${n} ${what}${n === 1 ? '' : 's'}`;
export function took(ms) {
  const s = Math.floor(ms / 1000);
  return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${s % 60}s`;
}

// `label` opens every line. An error can span lines or carry colour codes; here it stays one plain line.
export function print(label, text) {
  process.stderr.write(`${label} ${stripVTControlCharacters(text).replace(/[\x00-\x1f\x7f]+/g, ' ')}\n`);
}

// Runs `work`, saying what it waits for, then every STILL_EVERY_MS that it still does. The timer is
// cleared however the work ends, and never holds the process open by itself.
export async function during(label, what, work) {
  print(label, `waiting for ${what}`);
  const since = Date.now();
  const timer = setInterval(() => print(label, `still waiting for ${what}, ${took(Date.now() - since)} so far`), STILL_EVERY_MS);
  timer.unref();
  try { return await work(); } finally { clearInterval(timer); }
}
