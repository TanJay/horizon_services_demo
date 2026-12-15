// orders: accepts an order, stores it, asks for the stock through the queue and has the customer told.
const { serve, callJson, HttpError } = require("./http");
const db = require("./db");
const bus = require("./bus");

const NOTIFICATIONS = process.env.NOTIFICATIONS_URL || "http://localhost:8083";

async function placeOrder({ body }) {
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new HttpError(400, "an order needs at least one item");
  }
  const id = db.nextId("ord");
  const order = db.insert("orders", { id, customer: body.customer, items: body.items, status: "placed" });

  // Stock is reserved from the queue: the order is accepted now and inventory catches up.
  await bus.publish("order.placed", { orderId: id, items: body.items });

  await callJson(NOTIFICATIONS, "/notify", {
    method: "POST",
    body: { to: body.customer, template: "order-received", orderId: id },
  });
  return [202, order];
}

serve({
  "GET /health": async () => [200, { ok: true }],
  "POST /orders": placeOrder,
  "GET /orders/:id": async ({ params }) => {
    const order = db.find("orders", params.id);
    if (!order) throw new HttpError(404, `no order ${params.id}`);
    return [200, order];
  },
});
