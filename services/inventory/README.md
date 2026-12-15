# inventory

Knows how many of each product are on the shelf and holds stock for orders.

| Endpoint | What it does |
| --- | --- |
| `GET /stock/:sku` | Stock on hand for one product |
| `POST /reservations` | Holds the stock for an order, or answers 409 if there is not enough |
| `GET /health` | Liveness check |

Configuration: `DATABASE_URL` for Postgres.
