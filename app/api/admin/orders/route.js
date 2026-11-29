import { json } from "@/lib/http";
import { isAdmin } from "@/lib/auth";
import { listOrders } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request) {
  if (!isAdmin(request)) return json({ error: "Not signed in." }, 401);
  // Orders still waiting for a card payment are not shown to the shop: they only
  // appear once Stripe confirms the money (or if the customer chose cash).
  const orders = (await listOrders(150)).filter((o) => o.status !== "awaiting-payment");
  return json({ orders });
}
