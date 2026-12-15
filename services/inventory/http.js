// Small helpers every Harbor Parcel service shares: a router over node:http,
// JSON in and out, and a JSON call to another service. No packages needed.
const http = require("node:http");

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function send(res, status, payload) {
  res.writeHead(status, { "content-type": "application/json" });
  res.end(JSON.stringify(payload));
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let text = "";
    req.on("data", (chunk) => (text += chunk));
    req.on("end", () => {
      try {
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(new HttpError(400, "the body is not valid JSON"));
      }
    });
    req.on("error", reject);
  });
}

// routes: { "METHOD /path/:param": async ({ params, query, body }) => [status, payload] }
function serve(routes, port = Number(process.env.PORT || 8080)) {
  const table = Object.entries(routes).map(([key, handler]) => {
    const [method, pattern] = key.split(" ");
    return { method, parts: pattern.split("/"), handler };
  });
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const parts = url.pathname.split("/");
    for (const route of table) {
      if (route.method !== req.method || route.parts.length !== parts.length) continue;
      const params = {};
      const matches = route.parts.every((p, i) => {
        if (p.startsWith(":")) {
          params[p.slice(1)] = decodeURIComponent(parts[i]);
          return true;
        }
        return p === parts[i];
      });
      if (!matches) continue;
      try {
        const body = req.method === "GET" ? undefined : await readJson(req);
        const [status, payload] = await route.handler({ params, query: url.searchParams, body });
        return send(res, status, payload);
      } catch (err) {
        return send(res, err.status || 500, { error: err.message });
      }
    }
    send(res, 404, { error: "not found" });
  });
  server.listen(port, () => console.log(`listening on port ${port}`));
  return server;
}

// Calls another service and returns its JSON answer. Errors keep the other side's status.
async function callJson(baseUrl, path, { method = "GET", body } = {}) {
  const res = await fetch(new URL(path, baseUrl), {
    method,
    headers: { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const payload = await res.json().catch(() => ({}));
  if (!res.ok) throw new HttpError(res.status, payload.error || `${method} ${path} answered ${res.status}`);
  return payload;
}

module.exports = { serve, callJson, HttpError };
