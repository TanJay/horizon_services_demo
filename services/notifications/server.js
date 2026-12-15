// notifications: sends customers their order emails. Here it writes them to the log.
const { serve, HttpError } = require("./http");

const templates = {
  "order-confirmed": (m) => `Your Harbor Parcel order ${m.orderId} is confirmed.`,
  "order-received": (m) => `We have your Harbor Parcel order ${m.orderId} and are packing it now.`,
};

serve({
  "GET /health": async () => [200, { ok: true }],
  "POST /notify": async ({ body }) => {
    const render = templates[body.template];
    if (!render || !body.to) throw new HttpError(400, "a known template and a recipient are needed");
    console.log(`email to ${body.to}: ${render(body)}`);
    return [202, { queued: true }];
  },
});
