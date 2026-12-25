// What the staff write on a booking: "brings a trailer", "call before noon".

import { parseDay } from './days.js';
import { bookingOf, saveBooking } from './store.js';

export const MAX_NOTE = 200;

// Adds a note to a booking. Answers the booking's notes, or null when there is no such booking.
export function addNote(id, { text, day }) {
  const booking = bookingOf(id);
  if (!booking) return null;
  parseDay(day);
  const written = typeof text === 'string' ? text.trim() : '';
  if (!written || written.length > MAX_NOTE) throw new RangeError(`a note has 1 to ${MAX_NOTE} characters`);
  const notes = [...(booking.notes || []), { day, text: written }];
  saveBooking({ ...booking, notes });
  return notes;
}
