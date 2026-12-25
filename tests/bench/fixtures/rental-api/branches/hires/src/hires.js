// Hires: a contractor takes a tool for some days at a stretch, on account. A hire keeps its first day
// and its length.

import { toolOf } from './catalog.js';
import { daysBetween } from './days.js';
import { customerOf } from './store.js';

export function openHire({ customerId, toolId, from, to }) {
  customerOf(customerId);
  toolOf(toolId);
  const days = daysBetween(from, to);
  if (days < 0) throw new RangeError('a hire ends on or after the day it starts');
  return { customerId, toolId, from, days };
}
