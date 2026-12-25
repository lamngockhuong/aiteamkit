// Handing a booked tool over at the counter, and taking it back.

import { isActive } from './bookings.js';
import { daysBetween, parseDay } from './days.js';
import { bookingOf, saveBooking } from './store.js';

// Hands the tool over. Answers the booking as it now stands, or null when there is no such booking.
export function handOver(id, day) {
  const booking = bookingOf(id);
  if (!booking) return null;
  if (!isActive(booking)) throw new RangeError(`booking ${booking.id} is cancelled`);
  if (booking.pickedUpOn) throw new RangeError(`booking ${booking.id} is already picked up`);
  if (daysBetween(booking.from, day) < 0 || daysBetween(day, booking.to) < 0) {
    throw new RangeError(`booking ${booking.id} is not for that day`);
  }
  return saveBooking({ ...booking, pickedUpOn: day });
}

// Takes the tool back, and says how many days late it is.
export function takeBack(id, day) {
  const booking = bookingOf(id);
  if (!booking) return null;
  if (!booking.pickedUpOn) throw new RangeError(`booking ${booking.id} is not picked up`);
  if (booking.returnedOn) throw new RangeError(`booking ${booking.id} is already returned`);
  if (daysBetween(booking.pickedUpOn, day) < 0) throw new RangeError('a tool comes back on or after the day it was picked up');
  const saved = saveBooking({ ...booking, returnedOn: day });
  return { ...saved, daysLate: Math.max(0, daysBetween(booking.to, day)) };
}

// The bookings whose tool is out on a day, the one due back first at the top.
export function stillOut(bookings, day) {
  parseDay(day);
  return bookings.filter((b) => b.pickedUpOn && b.pickedUpOn <= day && (!b.returnedOn || b.returnedOn > day))
    .sort((a, b) => a.to.localeCompare(b.to))
    .map((b) => ({ bookingId: b.id, toolId: b.toolId, due: b.to, late: b.to < day }));
}
