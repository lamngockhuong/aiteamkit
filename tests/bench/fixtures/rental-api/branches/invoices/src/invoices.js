// The invoice for one rental: a line for the tool, one for the delivery when there was one, and sums.

import { toolOf } from './catalog.js';
import { deliveryLine } from './delivery.js';
import { isExempt } from './exemptions.js';
import { share } from './money.js';
import { VAT_RATE } from './vat.js';

const sum = (lines, field) => lines.reduce((total, line) => total + line[field], 0);

export function invoiceFor(customer, rental) {
  const tool = toolOf(rental.toolId);
  const net = tool.dayRate * rental.days;
  const lines = [{ text: tool.name, net, vat: isExempt(customer, rental.day) ? 0 : share(net, VAT_RATE) }];
  if (rental.delivery) lines.push(deliveryLine());
  const totals = { net: sum(lines, 'net'), vat: sum(lines, 'vat') };
  return { customer: customer.name, lines, ...totals, total: totals.net + totals.vat };
}
