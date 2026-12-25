// Taking a hired tool back.

import { addDays, daysBetween } from './days.js';

export const LATE_FEE = 1500;

export function lateFee(hire, returnedOn) {
  const late = daysBetween(addDays(hire.from, hire.days), returnedOn);
  return Math.max(0, late) * LATE_FEE;
}
