// Bringing the tool to the customer and fetching it again, at one price.

import { share } from './money.js';
import { VAT_RATE } from './vat.js';

export const DELIVERY_PRICE = 6000;

export function deliveryLine() {
  return { text: 'Delivery', net: DELIVERY_PRICE, vat: share(DELIVERY_PRICE, VAT_RATE) };
}
