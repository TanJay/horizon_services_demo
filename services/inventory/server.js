// inventory: knows how many of each product are on the shelf, and holds stock for orders.
// Orders arrive as events on the queue rather than as HTTP calls.
const { serve, HttpError } = require("./http");
const db = require("./db");
const bus = require("./bus");

for (const [sku, onHand] of [["BOX-S", 120], ["BOX-M", 80], ["TAPE", 300]]) {
  db.insert("stock", { id: sku, onHand });
}

function reserve({ orderId, items }) {
  const short = items.filter((item) => (db.find("stock", item.sku)?.onHand ?? 0) < item.quantity);
  if (short.length > 0) {
    console.warn(`order ${orderId}: not enough stock for ${short.map((item) => item.sku).join(", ")}`);
    return db.insert("reservations", { id: orderId, items, status: "short" });
  }
  for (const item of items) {
    db.update("stock", item.sku, { onHand: db.find("stock", item.sku).onHand - item.quantity });
  }
  return db.insert("reservations", { id: orderId, items, status: "held" });
}

bus.subscribe("order.placed", reserve);

serve({
  "GET /health": async () => [200, { ok: true }],
  "GET /stock/:sku": async ({ params }) => {
    const row = db.find("stock", params.sku);
    if (!row) throw new HttpError(404, `unknown product ${params.sku}`);
    return [200, { sku: row.id, onHand: row.onHand }];
  },
});
