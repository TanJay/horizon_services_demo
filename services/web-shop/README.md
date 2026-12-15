# web-shop

The shop front. It lists the parcel products and turns a checkout into an order.

| Endpoint | What it does |
| --- | --- |
| `GET /products` | The catalogue |
| `POST /checkout` | Places the order with the orders service (`ORDERS_URL`) |
| `GET /health` | Liveness check |
