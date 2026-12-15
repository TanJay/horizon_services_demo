// A very small Redis client for publishing and subscribing to events, so the services need no
// packages. It speaks just enough of the Redis protocol for PUBLISH and SUBSCRIBE.
const net = require("node:net");

function connect() {
  const { hostname, port } = new URL(process.env.REDIS_URL || "redis://localhost:6379");
  return net.createConnection({ host: hostname, port: Number(port || 6379) });
}

function encode(args) {
  return `*${args.length}\r\n` + args.map((a) => `$${Buffer.byteLength(a)}\r\n${a}\r\n`).join("");
}

// Reads one reply from the buffer at offset i: [value, next offset], or null if it is incomplete.
function parse(buf, i = 0) {
  const end = buf.indexOf("\r\n", i);
  if (end < 0) return null;
  const type = String.fromCharCode(buf[i]);
  const line = buf.toString("utf8", i + 1, end);
  if (type === "+" || type === ":") return [line, end + 2];
  if (type === "-") throw new Error(`Redis: ${line}`);
  if (type === "$") {
    const n = Number(line);
    if (n < 0) return [null, end + 2];
    if (buf.length < end + 2 + n + 2) return null;
    return [buf.toString("utf8", end + 2, end + 2 + n), end + 4 + n];
  }
  if (type === "*") {
    const items = [];
    let at = end + 2;
    for (let k = 0; k < Number(line); k++) {
      const item = parse(buf, at);
      if (!item) return null;
      items.push(item[0]);
      at = item[1];
    }
    return [items, at];
  }
  throw new Error(`unexpected reply from Redis: ${type}`);
}

// Sends one event to everyone subscribed to the topic.
function publish(topic, message) {
  return new Promise((resolve, reject) => {
    const socket = connect();
    socket.once("error", reject);
    socket.once("data", () => {
      socket.end();
      resolve();
    });
    socket.write(encode(["PUBLISH", topic, JSON.stringify(message)]));
  });
}

// Calls onMessage with every event sent to the topic, for as long as the service runs.
function subscribe(topic, onMessage) {
  const socket = connect();
  let buf = Buffer.alloc(0);
  socket.on("data", (chunk) => {
    buf = Buffer.concat([buf, chunk]);
    let reply;
    while ((reply = parse(buf))) {
      buf = buf.subarray(reply[1]);
      const [kind, channel, payload] = reply[0];
      if (kind === "message" && channel === topic) {
        Promise.resolve(onMessage(JSON.parse(payload))).catch((err) => console.error(`${topic}: ${err.message}`));
      }
    }
  });
  socket.on("error", (err) => console.error(`event bus: ${err.message}`));
  socket.write(encode(["SUBSCRIBE", topic]));
}

module.exports = { publish, subscribe };
