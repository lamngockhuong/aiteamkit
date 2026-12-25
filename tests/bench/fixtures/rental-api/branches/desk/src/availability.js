// Which days a tool is free, for the calendar on the desk.

import { isActive } from './bookings.js';
import { toolOf } from './catalog.js';
import { addDays, parseDay } from './days.js';
import { listBookings } from './store.js';

export const CALENDAR_DAYS = 14;

// Fourteen days from the one given, each with whether the tool is free on it.
export function calendarFor(toolId, from) {
  const tool = toolOf(toolId);
  parseDay(from);
  const taken = listBookings().filter((b) => isActive(b) && b.toolId === toolId);
  const days = Array.from({ length: CALENDAR_DAYS }, (_, i) => {
    const day = addDays(from, i);
    return { day, free: !taken.some((b) => b.from <= day && day <= b.to) };
  });
  return { tool: tool.name, days };
}

// The first day from the one given on which the tool is free for that many days in a row.
export function firstFree(toolId, from, count = 1) {
  if (!Number.isInteger(count) || count < 1) throw new RangeError(`bad number of days ${count}`);
  toolOf(toolId);
  parseDay(from);
  const taken = listBookings().filter((b) => isActive(b) && b.toolId === toolId && b.to >= from)
    .sort((a, b) => a.from.localeCompare(b.from));
  let day = from;
  for (const b of taken) {
    if (addDays(day, count - 1) < b.from) return day;
    if (b.to >= day) day = addDays(b.to, 1);
  }
  return day;
}
