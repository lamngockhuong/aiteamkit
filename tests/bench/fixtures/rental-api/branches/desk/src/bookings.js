// Booking a tool, the list of the day's pickups, and the pages of bookings the desk leafs through.

import { toolOf } from './catalog.js';
import { daysBetween, parseDay } from './days.js';
import { customerOf, listBookings, saveBooking } from './store.js';

export const PAGE_SIZE = 20;

const overlaps = (a, b) => a.from <= b.to && b.from <= a.to;
export const isActive = (booking) => booking.cancelledOn == null;

function checkPeriod({ from, to, time }) {
  parseDay(from);
  parseDay(to);
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new RangeError(`bad time ${time}`);
}

export function createBooking({ customerId, toolId, from, to, time = '08:00' }) {
  customerOf(customerId);
  toolOf(toolId);
  checkPeriod({ from, to, time });
  if (listBookings().some((b) => isActive(b) && b.toolId === toolId && overlaps(b, { from, to }))) {
    throw new RangeError(`${toolId} is already booked on those days`);
  }
  return saveBooking({ customerId, toolId, from, to, time });
}

// The price of a booking: every day of it, the first and the last included.
export function priceOf(booking) {
  return toolOf(booking.toolId).dayRate * (daysBetween(booking.from, booking.to) + 1);
}

export function pickupsOn(day) {
  parseDay(day);
  return listBookings().filter((b) => isActive(b) && b.from === day)
    .sort((a, b) => a.time.localeCompare(b.time))
    .map((b) => ({ bookingId: b.id, tool: toolOf(b.toolId).name, time: b.time }));
}

// One page of bookings, the newest number first.
export function bookingsPage(page = 1) {
  if (!Number.isInteger(page) || page < 1) throw new RangeError(`bad page ${page}`);
  const all = listBookings().sort((a, b) => b.id - a.id);
  const start = page * PAGE_SIZE;
  return { page, pages: Math.max(1, Math.ceil(all.length / PAGE_SIZE)), bookings: all.slice(start, start + PAGE_SIZE) };
}
