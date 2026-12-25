// Letting a customer keep a tool longer than booked.

import { isActive, priceOf } from './bookings.js';
import { addDays, daysBetween } from './days.js';
import { bookingOf, listBookings, saveBooking } from './store.js';

// Moves a booking's last day later when nobody else has the tool on the days added. Answers the new
// last day and what the added days cost, or null when there is no such booking.
export function extendBooking(id, to) {
  const booking = bookingOf(id);
  if (!booking) return null;
  if (!isActive(booking) || booking.returnedOn) throw new RangeError(`booking ${booking.id} is over`);
  if (daysBetween(booking.to, to) < 1) throw new RangeError('a booking is extended to a later day');
  const firstAdded = addDays(booking.to, 1);
  const inTheWay = listBookings().find((b) => b.id !== booking.id && b.toolId === booking.toolId && isActive(b)
    && b.from <= to && b.to >= firstAdded);
  if (inTheWay) throw new RangeError(`the tool is booked from ${inTheWay.from}`);
  const extended = saveBooking({ ...booking, to });
  return { bookingId: booking.id, to, added: priceOf(extended) - priceOf(booking) };
}
