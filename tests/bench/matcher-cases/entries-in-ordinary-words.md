# Review

## Blocking

- **The deposit is off by a factor of 100** (`src/deposits.js:7-10`): `share()` expects basis points.
- **A customer who cancels 48 hours ahead loses the deposit** (`src/cancellations.js:12`): the README says two or more.
- **Statements bill inactive bookings** (`src/statements.js:23`): the filter lacks `isActive`.

## Should fix

- **The deposit grows when a booking is extended** (`src/deposits.js:9-11`): it takes 20 percent of the price as it is now.
- **A tool that has not come back can be handed over again** (`src/handovers.js:8-17`).
- **The calendar recalculates every booking for every day** (`src/availability.js:15-17`): slow with many.
- **The due month is not computed correctly** (`src/statements.js:17`): off by one.
- **A bad month gives an unclear error** (`src/statements.js:16`): the message should be about the month, not the day.
