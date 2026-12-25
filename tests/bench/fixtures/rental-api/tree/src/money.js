// Amounts are integers in cents. A rate is in hundredths of a percent, the unit the tax office and the
// card company use in their files, so 2500 is 25 percent, and a rate is an integer too.

// The part of an amount a rate stands for, to the nearest cent.
export function share(cents, rate) {
  return Math.round((cents * rate) / 10_000);
}
