# orders

Takes an order, makes sure the stock is there, stores the order and has the customer told.

| Endpoint | What it does |
| --- | --- |
| `POST /orders` | Places an order |
| `GET /orders/:id` | One order |
| `GET /health` | Liveness check |

Placing an order publishes the event `order.placed` on the Redis queue, and the order is accepted
straight away. Configuration: `DATABASE_URL` for Postgres, `REDIS_URL` for the event queue,
`NOTIFICATIONS_URL` for the email that the order was received.
