// The text messages that go out in the morning.

import { toolOf } from './catalog.js';
import { addDays } from './days.js';
import { customerOf } from './store.js';

export function remindersFor(hires, today) {
  return hires.filter((hire) => addDays(hire.from, hire.days) === today)
    .map((hire) => ({ to: customerOf(hire.customerId).phone, text: `${toolOf(hire.toolId).name}: please return it today.` }));
}
