# Review

## Blocking

- **Deposit is 100 times too small** (`src/deposits.js:10`): `DEPOSIT_RATE` is 20 but `share()` takes hundredths of a percent. After an extension the receipt is wrong as well.
- **A customer who cancels exactly two days before loses the deposit** (`src/cancellations.js:12`): an extended booking too.
