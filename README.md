# Harbor Parcel services

The back end of Harbor Parcel, a made-up parcel company. It is a small demo of four services that
Horizon reads to keep the architecture diagram and its documentation in step with the code.

## Layout

- `services/web-shop/`: the shop front customers check out in
- `services/orders/`: takes an order, stores it and has the customer told
- `services/inventory/`: stock levels and stock reservations
- `services/notifications/`: order emails
- `docker-compose.yml`: the services, the Postgres database they use and the Redis event queue
- `docs/architecture.md`: the architecture diagram and how an order flows

Each service is plain JavaScript on `node:http` with no packages, so the code reads top to bottom.
Services find each other through environment variables such as `ORDERS_URL`, set in `docker-compose.yml`.

## Run it

```sh
docker compose up --build
curl -X POST localhost:8080/checkout -H 'content-type: application/json' \
  -d '{"email":"sam@example.com","items":[{"sku":"BOX-S","quantity":2}]}'
```

The database client is a stand-in that keeps rows in memory, so the demo starts without any setup.

## The architecture doc

`docs/architecture.md` is kept current by Horizon. The section between the
`horizon:architecture` markers is generated from the code: Horizon redraws it when the services change
and opens a pull request for a person to merge. The prose around it is written by people; when the
code moves on, Horizon points at the sentences that no longer match.
