# orders

Takes an order, makes sure the stock is there, stores the order and has the customer told.

| Endpoint | What it does |
| --- | --- |
| `POST /orders` | Places an order |
| `GET /orders/:id` | One order |
| `GET /health` | Liveness check |

Configuration: `DATABASE_URL` for Postgres, `INVENTORY_URL` to reserve stock and wait for the answer,
`NOTIFICATIONS_URL` for the confirmation email.
