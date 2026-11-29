// Order storage.
//   - MongoDB: set MONGODB_URI (and optionally MONGODB_DB, default "crave"). Works on Vercel
//     with a free MongoDB Atlas cluster. Orders go in the "orders" collection.
//   - On the live site: set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
//     (or KV_REST_API_URL and KV_REST_API_TOKEN from Vercel's storage tab).
//   - While developing on your own computer: orders are saved to .data/orders.json.
// Serverless hosts (like Vercel) cannot keep files, so the live site needs the first option.

import fs from "fs";
import path from "path";

function redisConfig() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url && token ? { url, token } : null;
}

function mongoConfigured() {
  return Boolean(process.env.MONGODB_URI);
}

export function storeMode() {
  if (mongoConfigured()) return "mongodb";
  return redisConfig() ? "redis" : "file";
}

// One shared connection, reused between requests (important on serverless hosts).
async function mongoOrders() {
  if (!globalThis._craveMongo) {
    const { MongoClient } = await import("mongodb");
    const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    globalThis._craveMongo = client.connect().then((c) => {
      const col = c.db(process.env.MONGODB_DB || "crave").collection("orders");
      col.createIndex({ createdAt: -1 }).catch(() => {});
      return col;
    });
    globalThis._craveMongo.catch(() => {
      globalThis._craveMongo = null;
    });
  }
  return globalThis._craveMongo;
}

const fromMongo = (doc) => {
  if (!doc) return null;
  const { _id, ...rest } = doc;
  return rest;
};

async function redis(commands) {
  const { url, token } = redisConfig();
  const response = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`Order database error (${response.status})`);
  const results = await response.json();
  return results.map((r) => {
    if (r.error) throw new Error(r.error);
    return r.result;
  });
}

const FILE = path.join(process.cwd(), ".data", "orders.json");

function readFile() {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return {};
  }
}

function writeFile(data) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
}

export async function saveOrder(order) {
  if (mongoConfigured()) {
    const col = await mongoOrders();
    await col.insertOne({ _id: order.id, ...order });
    return order;
  }
  if (redisConfig()) {
    await redis([
      ["SET", `order:${order.id}`, JSON.stringify(order)],
      ["LPUSH", "orders", order.id],
    ]);
    return order;
  }
  const data = readFile();
  data[order.id] = order;
  writeFile(data);
  return order;
}

export async function getOrder(id) {
  if (!/^[a-f0-9]{24}$/.test(String(id))) return null;
  if (mongoConfigured()) {
    const col = await mongoOrders();
    return fromMongo(await col.findOne({ _id: String(id) }));
  }
  if (redisConfig()) {
    const [raw] = await redis([["GET", `order:${id}`]]);
    return raw ? JSON.parse(raw) : null;
  }
  return readFile()[id] || null;
}

export async function listOrders(limit = 100) {
  if (mongoConfigured()) {
    const col = await mongoOrders();
    const docs = await col.find({}).sort({ createdAt: -1 }).limit(limit).toArray();
    return docs.map(fromMongo);
  }
  if (redisConfig()) {
    const [ids] = await redis([["LRANGE", "orders", 0, limit - 1]]);
    if (!ids || ids.length === 0) return [];
    const results = await redis(ids.map((id) => ["GET", `order:${id}`]));
    return results.filter(Boolean).map((raw) => JSON.parse(raw));
  }
  return Object.values(readFile())
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, limit);
}

// ---------------------------------------------------------------------------
// Customers. Everyone who places an order is saved here automatically (keyed by
// phone number), and the shop can also import its existing customer list.
// Used by the admin "Customers" tab for offer messages.
// ---------------------------------------------------------------------------

export const phoneKey = (phone) => String(phone || "").replace(/\D/g, "").replace(/^44/, "0");

async function mongoCustomers() {
  if (!globalThis._craveMongoCustomers) {
    const { MongoClient } = await import("mongodb");
    const client = new MongoClient(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
    globalThis._craveMongoCustomers = client.connect().then((c) =>
      c.db(process.env.MONGODB_DB || "crave").collection("customers")
    );
    globalThis._craveMongoCustomers.catch(() => {
      globalThis._craveMongoCustomers = null;
    });
  }
  return globalThis._craveMongoCustomers;
}

const CUSTOMERS_FILE = path.join(process.cwd(), ".data", "customers.json");

function readCustomersFile() {
  try {
    return JSON.parse(fs.readFileSync(CUSTOMERS_FILE, "utf8"));
  } catch {
    return {};
  }
}

function writeCustomersFile(data) {
  fs.mkdirSync(path.dirname(CUSTOMERS_FILE), { recursive: true });
  fs.writeFileSync(CUSTOMERS_FILE, JSON.stringify(data, null, 2));
}

async function upsertCustomer(record) {
  const key = phoneKey(record.phone);
  if (!key || key.length < 10) return null;
  const now = new Date().toISOString();
  if (mongoConfigured()) {
    const col = await mongoCustomers();
    const existing = await col.findOne({ _id: key });
    const merged = {
      phone: record.phone || existing?.phone || "",
      name: record.name || existing?.name || "",
      email: record.email || existing?.email || "",
      address: record.address || existing?.address || "",
      town: record.town || existing?.town || "",
      postcode: record.postcode || existing?.postcode || "",
      source: existing?.source === "import" ? "import" : record.source || existing?.source || "order",
      firstSeenAt: existing?.firstSeenAt || now,
      lastSeenAt: now,
    };
    await col.replaceOne({ _id: key }, { _id: key, ...merged }, { upsert: true });
    return merged;
  }
  if (redisConfig()) {
    const [raw] = await redis([["GET", `customer:${key}`]]);
    const existing = raw ? JSON.parse(raw) : null;
    const merged = {
      phone: record.phone || existing?.phone || "",
      name: record.name || existing?.name || "",
      email: record.email || existing?.email || "",
      address: record.address || existing?.address || "",
      town: record.town || existing?.town || "",
      postcode: record.postcode || existing?.postcode || "",
      source: existing?.source === "import" ? "import" : record.source || existing?.source || "order",
      firstSeenAt: existing?.firstSeenAt || now,
      lastSeenAt: now,
    };
    await redis([
      ["SET", `customer:${key}`, JSON.stringify(merged)],
      ["SADD", "customers", key],
    ]);
    return merged;
  }
  const data = readCustomersFile();
  const existing = data[key];
  const merged = {
    phone: record.phone || existing?.phone || "",
    name: record.name || existing?.name || "",
    email: record.email || existing?.email || "",
    address: record.address || existing?.address || "",
    town: record.town || existing?.town || "",
    postcode: record.postcode || existing?.postcode || "",
    source: existing?.source === "import" ? "import" : record.source || existing?.source || "order",
    firstSeenAt: existing?.firstSeenAt || now,
    lastSeenAt: now,
  };
  data[key] = merged;
  writeCustomersFile(data);
  return merged;
}

export async function recordCustomerFromOrder(order) {
  const c = order.customer || {};
  return upsertCustomer({
    name: c.name,
    phone: c.phone,
    email: c.email,
    address: c.address,
    town: c.town,
    postcode: c.postcode,
    source: "order",
  });
}

export async function importCustomers(rows) {
  let imported = 0;
  for (const row of rows || []) {
    const saved = await upsertCustomer({ ...row, source: "import" });
    if (saved) imported += 1;
  }
  return imported;
}

export async function listCustomers() {
  if (mongoConfigured()) {
    const col = await mongoCustomers();
    const docs = await col.find({}).toArray();
    return docs.map(({ _id, ...rest }) => rest);
  }
  if (redisConfig()) {
    const [keys] = await redis([["SMEMBERS", "customers"]]);
    if (!keys || keys.length === 0) return [];
    const results = await redis(keys.map((key) => ["GET", `customer:${key}`]));
    return results.filter(Boolean).map((raw) => JSON.parse(raw));
  }
  return Object.values(readCustomersFile());
}

export async function updateOrder(id, patch) {
  const order = await getOrder(id);
  if (!order) return null;
  const updated = { ...order, ...patch, updatedAt: new Date().toISOString() };
  if (mongoConfigured()) {
    const col = await mongoOrders();
    await col.replaceOne({ _id: String(id) }, { _id: String(id), ...updated });
  } else if (redisConfig()) {
    await redis([["SET", `order:${id}`, JSON.stringify(updated)]]);
  } else {
    const data = readFile();
    data[id] = updated;
    writeFile(data);
  }
  return updated;
}
