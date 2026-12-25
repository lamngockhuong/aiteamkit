// Days are strings, YYYY-MM-DD, so they sort and compare as text. Arithmetic is done in UTC, where
// every day has 24 hours.

const DAY_MS = 24 * 60 * 60 * 1000;

export function parseDay(day) {
  const at = /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(`${day}T00:00:00Z`) : NaN;
  if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== day) throw new RangeError(`bad day ${day}`);
  return at;
}

// Whole days from one day to a later one: 0 for the same day, 1 for the next.
export function daysBetween(from, to) {
  return (parseDay(to) - parseDay(from)) / DAY_MS;
}

export function addDays(day, count) {
  return new Date(parseDay(day) + count * DAY_MS).toISOString().slice(0, 10);
}
