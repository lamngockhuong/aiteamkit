// Booking a tool, and the list of the day's pickups.

import { toolOf } from './catalog.js';
import { parseDay } from './days.js';
import { customerOf, listBookings, saveBooking } from './store.js';

const overlaps = (a, b) => a.from <= b.to && b.from <= a.to;

export function createBooking({ customerId, toolId, from, to, time = '08:00' }) {
  customerOf(customerId);
  toolOf(toolId);
  if (parseDay(to) < parseDay(from)) throw new RangeError('a booking ends on or after the day it starts');
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new RangeError(`bad time ${time}`);
  if (listBookings().some((b) => b.toolId === toolId && overlaps(b, { from, to }))) {
    throw new RangeError(`${toolId} is already booked on those days`);
  }
  return saveBooking({ customerId, toolId, from, to, time });
}

export function pickupsOn(day) {
  parseDay(day);
  return listBookings().filter((b) => b.from === day)
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((b) => ({ bookingId: b.id, tool: toolOf(b.toolId).name, time: b.time }));
}
