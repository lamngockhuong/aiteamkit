// The file the bookkeeper opens in a spreadsheet once a month: a header, then a row per booking that
// was not cancelled, with the price as a decimal.

import { isActive, priceOf } from './bookings.js';
import { toolOf } from './catalog.js';
import { parseDay } from './days.js';
import { customerOf, listBookings } from './store.js';

const HEADER = ['booking', 'day', 'customer', 'tool', 'price'];

export function bookkeepingFile(month) {
  parseDay(`${month}-01`);
  const rows = listBookings().filter((b) => isActive(b) && b.from.startsWith(`${month}-`))
    .map((b) => [b.id, b.from, customerOf(b.customerId).name, toolOf(b.toolId).name, (priceOf(b) / 100).toFixed(2)]);
  return `${[HEADER, ...rows].map((row) => row.join(',')).join('\n')}\n`;
}
