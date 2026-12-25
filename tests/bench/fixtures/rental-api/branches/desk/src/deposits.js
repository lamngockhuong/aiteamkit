// The deposit a customer pays when booking, and what is left to pay at the pickup.

import { priceOf } from './bookings.js';
import { share } from './money.js';

// Twenty percent of the price.
export const DEPOSIT_RATE = 20;

export function depositFor(booking) {
  return share(priceOf(booking), DEPOSIT_RATE);
}

export function leftToPay(booking) {
  return priceOf(booking) - depositFor(booking);
}
