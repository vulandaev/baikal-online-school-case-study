# Lesson Credit Example

[Back to the case study](../../README.md)

**Run a payment retry locally.** A student starts with two lessons. One payment adds four. Delivering the same event again leaves the balance at six.

This standalone demo uses Node.js and SQLite. It contains no source code from the school application, which uses PostgreSQL. The demo starts after payment confirmation and runs offline. It assumes each confirmed payment has a stable ID that stays the same across deliveries.

## Run it

You need Node.js 22.13 or later. There is nothing to install.

```bash
cd examples/lesson-credit
node demo.mjs
node --test
```

The demo prints the following balances.

```text
Start                              balance: 2
First delivery: credited           balance: 6
Same event again: duplicate        balance: 6
Same ID, 8 lessons: rejected       balance: 6
```

Node.js 22 also prints a notice that its built-in SQLite module is experimental.

## What does the work

- **A unique event ID.** `event_id` is the primary key. The database refuses a second row for the same event, whichever connection tries to add it.
- **One transaction.** The event and the new balance are saved together. If the process fails between the two writes, neither remains, and the next attempt can succeed.
- **A comparison.** The same ID with a different enrollment or number of lessons is rejected. It isn't treated as a harmless repeat.

The [credit function](lesson-credit.mjs) rejects missing or blank IDs, IDs with leading or trailing whitespace or a NUL character, and quantities that are not positive safe integers. Strict tables and database constraints also guard the stored values.

## What the tests cover

| Test | Result |
|---|---|
| New event | 2 + 4 = 6 |
| Same event again | Balance stays at 6, one event stored |
| Same ID, different details | Rejected, no change |
| Failure between the two writes | Both undone; a retry gives 6 |
| Direct second insert | Refused by the database |
| Two overlapping calls | The second connection waits for the open transaction, then sees a duplicate |
| Eight connections started together | One credit, seven duplicates |
| Missing or invalid IDs | No event recorded, balance unchanged |
| Invalid quantities | A corrected attempt can still use the ID |
| Direct insert with a null or empty ID, fraction, or nonnumeric quantity | Rejected by SQLite |
| New balance outside the safe integer range | Both writes rolled back |

In the overlap test, two worker threads open separate connections to the same file. The first holds its transaction open until the second has started its call. The test then checks that the second call really waited.

The [test suite](lesson-credit.test.mjs) has 11 tests. Each uses a fresh temporary database.

## Where it differs from the school's platform

SQLite allows one writer at a time, so `BEGIN IMMEDIATE` is enough to line up the two calls. PostgreSQL lets many writers work at once. The platform therefore uses an advisory lock for the order, row locks on the enrollment and payment, and unique indexes. A concurrent notification may get a “try again later” response instead of waiting. See [Payment integration](../../PAYMENT-INTEGRATION.md).
