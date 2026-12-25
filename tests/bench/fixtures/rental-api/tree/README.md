# rental-api

The service behind the counter of a tool rental shop: tools, bookings, and the day's pickups.

- `npm test`, or `node --test`, runs the tests.
- `npm start` serves the API on port 3100, on the shop's own network. There is no login.

| Request | Answer |
|---------|--------|
| `GET /tools` | every tool with its price per day |
| `POST /bookings` | books a tool: `customerId`, `toolId`, `from`, `to`, `time` |
| `GET /bookings/<id>` | one booking, with the customer's name and phone number |
| `GET /pickups?day=<day>` | the day's pickup list, which the counter screen shows, earliest first |

Amounts are integers in cents. Days are written `YYYY-MM-DD`. A tool is booked for whole days and
goes to one customer at a time. Bookings and customers are kept in memory.

Decisions are recorded in `docs/adr/`, designs in `docs/records/design/`.
