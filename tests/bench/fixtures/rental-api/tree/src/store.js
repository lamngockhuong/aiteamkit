// Customers and bookings, in memory. What goes in and what comes out is a copy, so a caller that
// changes what it was given changes nothing here until it saves it.

const customers = new Map();
const bookings = new Map();
let nextBooking = 1001;

export function saveCustomer(customer) {
  customers.set(customer.id, { ...customer });
}

export function customerOf(id) {
  const found = customers.get(id);
  if (!found) throw new RangeError(`unknown customer ${id}`);
  return { ...found };
}

// Saves a new booking under the next number, or an existing one under its own.
export function saveBooking(booking) {
  const saved = { ...booking, id: booking.id ?? nextBooking++ };
  bookings.set(saved.id, saved);
  return { ...saved };
}

export function bookingOf(id) {
  const found = bookings.get(Number(id));
  return found ? { ...found } : null;
}

export const listBookings = () => [...bookings.values()].map((b) => ({ ...b }));
