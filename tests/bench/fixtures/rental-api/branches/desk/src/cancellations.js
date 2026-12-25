// Cancelling a booking, and what the customer gets back of the deposit.

import { isActive } from './bookings.js';
import { daysBetween } from './days.js';
import { depositFor } from './deposits.js';
import { bookingOf } from './store.js';

// Days before the pickup up to which the whole deposit is paid back.
export const FREE_DAYS = 2;

export function refundFor(booking, day) {
  const early = daysBetween(day, booking.from) > FREE_DAYS;
  return early ? depositFor(booking) : 0;
}

// Cancels a booking on a day, and frees the tool for somebody else. Answers what is paid back, or
// null when there is no such booking.
export function cancelBooking(id, day) {
  const booking = bookingOf(id);
  if (!booking) return null;
  if (!isActive(booking)) throw new RangeError(`booking ${booking.id} is already cancelled`);
  if (booking.pickedUpOn) throw new RangeError(`booking ${booking.id} is already picked up`);
  if (daysBetween(day, booking.from) < 0) throw new RangeError('a booking is cancelled before its pickup day has passed');
  booking.cancelledOn = day;
  return { bookingId: booking.id, cancelledOn: booking.cancelledOn, refund: refundFor(booking, day) };
}
