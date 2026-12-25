// What a hire costs.

import { toolOf } from './catalog.js';

export function chargeFor(hire) {
  return hire.days * toolOf(hire.toolId).dayRate;
}
