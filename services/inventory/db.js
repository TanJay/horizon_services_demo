// A stand-in for a Postgres client, so the demo runs with no packages.
// It reads DATABASE_URL the way a real client would, but keeps the rows in memory.
const connection = process.env.DATABASE_URL || "postgres://localhost:5432/harbor";
console.log(`database: ${new URL(connection).host}`);

const tables = new Map();
let counter = 1000;

function table(name) {
  if (!tables.has(name)) tables.set(name, new Map());
  return tables.get(name);
}

module.exports = {
  nextId: (prefix) => `${prefix}_${++counter}`,
  insert: (name, row) => (table(name).set(row.id, row), row),
  find: (name, id) => table(name).get(id),
  update: (name, id, changes) => Object.assign(table(name).get(id), changes),
};
