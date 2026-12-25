# Review

## Should fix

- **The deposit takes 20% of the new price** (`src/deposits.js:9-11`): it is recomputed, not what was paid.
- **Extending a booking by three days raises the refund** (`src/deposits.js:10`, `src/cancellations.js:12`): more is paid back than was paid.
- **The refund has no test** (`src/cancellations.js:11-13`): nothing fails without it.
