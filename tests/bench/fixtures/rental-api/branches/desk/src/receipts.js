// The receipt printed at the pickup: plain text, forty characters wide.

import { priceOf } from './bookings.js';
import { toolOf } from './catalog.js';
import { daysBetween } from './days.js';
import { depositFor, leftToPay } from './deposits.js';
import { bookingOf } from './store.js';

const WIDTH = 40;

const decimals = (cents) => (cents / 100).toFixed(2);

// A text on the left and an amount on the right, with dots between.
function line(text, cents) {
  const amount = decimals(cents);
  const left = text.slice(0, WIDTH - amount.length - 2);
  return `${left} ${'.'.repeat(WIDTH - left.length - amount.length - 2)} ${amount}`;
}

// The receipt for a booking, or null when there is no such booking.
export function receiptFor(id) {
  const booking = bookingOf(id);
  if (!booking) return null;
  const tool = toolOf(booking.toolId);
  const days = daysBetween(booking.from, booking.to) + 1;
  return [
    `Booking ${booking.id}`,
    `${booking.from} to ${booking.to}`,
    '-'.repeat(WIDTH),
    line(`${tool.name}, ${days} ${days === 1 ? 'day' : 'days'}`, priceOf(booking)),
    line('Paid when booking', -depositFor(booking)),
    '-'.repeat(WIDTH),
    line('To pay', leftToPay(booking)),
    '',
  ].join('\n');
}
