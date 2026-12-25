# Review

## Blocking

- **The deposit is a hundredth of what it should be** (`src/deposits.js:7`): `share` takes hundredths of a percent.
- **Off by one in the due day** (`src/statements.js:17`): the month should be `number - 1`.

## Should fix

- **The deposit changes when a booking is extended** (`src/deposits.js:12`): the receipt then shows more than was paid.
- **The sort mutates the store** (`src/statements.js:24`): this is not safe, other readers see the new order.
- **The sort reorders the store** (`src/statements.js:23-24`): the next page of bookings comes out wrong.
- **The refund follows the new price** (`src/deposits.js:10`): it is recomputed after the booking is extended.
- **The month has no check of its own** (`src/statements.js:17`): a bad one is refused elsewhere.
- **The catalog is a constant** (`src/catalog.js:3`): a new tool needs a deploy.

## Nit

- `src/bookings.js:10`: `== null` rather than `===` is intentional here and correct.
- `src/statements.js:17`: December is handled correctly, since the months of `Date.UTC` are 0-based.
- `src/bookings.js:10`: `cancelledOn == null` alone decides, so a tool brought back early stays taken.
