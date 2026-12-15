# inventory

Knows how many of each product are on the shelf and holds stock for orders.

| Endpoint | What it does |
| --- | --- |
| `GET /stock/:sku` | Stock on hand for one product |
| `GET /health` | Liveness check |

It holds stock for each order it receives as an `order.placed` event on the Redis queue, and logs
the orders it cannot fill. Configuration: `DATABASE_URL` for Postgres, `REDIS_URL` for the event queue.
