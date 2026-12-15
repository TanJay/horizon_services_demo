// orders: accepts an order, reserves the stock for it, stores it and has the customer told.
const { serve, callJson, HttpError } = require("./http");
const db = require("./db");

const INVENTORY = process.env.INVENTORY_URL || "http://localhost:8082";
const NOTIFICATIONS = process.env.NOTIFICATIONS_URL || "http://localhost:8083";

async function placeOrder({ body }) {
  if (!Array.isArray(body.items) || body.items.length === 0) {
    throw new HttpError(400, "an order needs at least one item");
  }
  const id = db.nextId("ord");

  // Reserve the stock first and wait for the answer: if inventory says no, there is no order.
  await callJson(INVENTORY, "/reservations", { method: "POST", body: { orderId: id, items: body.items } });

  const order = db.insert("orders", { id, customer: body.customer, items: body.items, status: "confirmed" });
  await callJson(NOTIFICATIONS, "/notify", {
    method: "POST",
    body: { to: body.customer, template: "order-confirmed", orderId: id },
  });
  return [201, order];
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
