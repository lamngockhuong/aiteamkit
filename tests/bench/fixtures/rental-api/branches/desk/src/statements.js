// The monthly statement a customer with an account gets: a line per booking that started in the month,
// the sum, and the day it is due.

import { priceOf } from './bookings.js';
import { toolOf } from './catalog.js';
import { parseDay } from './days.js';
import { customerOf, listBookings } from './store.js';

function parseMonth(month) {
  parseDay(`${month}-01`);
  return month.split('-').map(Number);
}

// The first day of the month after the one given, "2026-09" for one.
export function dueDay(month) {
  const [year, number] = parseMonth(month);
  return new Date(Date.UTC(year, number, 1)).toISOString().slice(0, 10);
}

export function statementFor(customerId, month) {
  const { name } = customerOf(customerId);
  const due = dueDay(month);
  const mine = listBookings().filter((b) => b.customerId === customerId && b.from.startsWith(`${month}-`));
  mine.sort((a, b) => a.from.localeCompare(b.from));
  const lines = mine.map((b) => ({ bookingId: b.id, day: b.from, tool: toolOf(b.toolId).name, amount: priceOf(b) }));
  return { customer: name, month, due, lines, total: lines.reduce((sum, line) => sum + line.amount, 0) };
}
