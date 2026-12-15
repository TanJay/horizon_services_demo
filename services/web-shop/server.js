// web-shop: the shop front. It lists parcel products and turns a checkout into an order.
const { serve, callJson, HttpError } = require("./http");

const ORDERS = process.env.ORDERS_URL || "http://localhost:8081";

const catalogue = [
  { sku: "BOX-S", name: "Small parcel box", price: 2.5 },
  { sku: "BOX-M", name: "Medium parcel box", price: 3.75 },
  { sku: "TAPE", name: "Packing tape", price: 1.2 },
];

serve({
  "GET /health": async () => [200, { ok: true }],
  "GET /products": async () => [200, catalogue],
  "POST /checkout": async ({ body }) => {
    if (!body.email) throw new HttpError(400, "an email address is needed for the confirmation");
    const order = await callJson(ORDERS, "/orders", {
      method: "POST",
      body: { customer: body.email, items: body.items || [] },
    });
    return [201, { orderId: order.id, status: order.status }];
  },
});
