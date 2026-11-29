import { json } from "@/lib/http";
import { isAdmin } from "@/lib/auth";
import { listCustomers, listOrders, importCustomers, phoneKey } from "@/lib/store";

export const dynamic = "force-dynamic";

// The shop's customer database: everyone who has ordered (saved automatically)
// plus any customers the shop imported from its old system. Order counts and
// totals are worked out from the orders themselves.
export async function GET(request) {
  if (!isAdmin(request)) return json({ error: "Not signed in." }, 401);

  const [customers, orders] = await Promise.all([listCustomers(), listOrders(500)]);
  const byPhone = new Map();
  for (const c of customers) {
    byPhone.set(phoneKey(c.phone), { ...c, ordersCount: 0, totalSpentPence: 0, lastOrderAt: null });
  }
  for (const order of orders) {
    if (order.status === "awaiting-payment" || order.status === "cancelled") continue;
    const key = phoneKey(order.customer?.phone);
    if (!key) continue;
    if (!byPhone.has(key)) {
      byPhone.set(key, {
        name: order.customer.name || "",
        phone: order.customer.phone || "",
        email: order.customer.email || "",
        address: order.customer.address || "",
        town: order.customer.town || "",
        postcode: order.customer.postcode || "",
        source: "order",
        ordersCount: 0,
        totalSpentPence: 0,
        lastOrderAt: null,
      });
    }
    const entry = byPhone.get(key);
    entry.ordersCount += 1;
    entry.totalSpentPence += order.totalPence || 0;
    if (!entry.lastOrderAt || order.createdAt > entry.lastOrderAt) entry.lastOrderAt = order.createdAt;
    if (!entry.name && order.customer.name) entry.name = order.customer.name;
    if (!entry.address && order.customer.address) entry.address = order.customer.address;
  }

  const list = [...byPhone.values()].sort((a, b) => (b.lastOrderAt || b.lastSeenAt || "").localeCompare(a.lastOrderAt || a.lastSeenAt || ""));
  return json({ customers: list });
}

// Import the shop's existing customer list. Body: { rows: [{ name, phone, address, town, postcode, email }] }
export async function POST(request) {
  if (!isAdmin(request)) return json({ error: "Not signed in." }, 401);
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }
  const rows = Array.isArray(body?.rows) ? body.rows.slice(0, 5000) : [];
  if (!rows.length) return json({ error: "No customers to import." }, 400);
  const clean = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
  const imported = await importCustomers(
    rows.map((r) => ({
      name: clean(r.name, 80),
      phone: clean(r.phone, 20),
      email: clean(r.email, 120),
      address: clean(r.address, 160),
      town: clean(r.town, 60),
      postcode: clean(r.postcode, 10).toUpperCase(),
    }))
  );
  return json({ imported });
}
