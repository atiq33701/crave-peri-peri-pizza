import { json } from "@/lib/http";
import { getOrder, updateOrder } from "@/lib/store";
import { cardMode, getStripeSession, createStripeCheckout } from "@/lib/payments";
import { sendReceiptEmail } from "@/lib/notify";

export const dynamic = "force-dynamic";

// If this order is waiting on a Stripe payment, ask Stripe for the real status.
// Only a Stripe-confirmed payment can mark the order PAID and release it to the shop.
async function confirmStripePayment(order) {
  if (order.payment?.method !== "card" || order.payment?.status !== "pending" || !order.payment?.sessionId) return order;
  if (cardMode() !== "stripe") return order;
  try {
    const result = await getStripeSession(order.payment.sessionId);
    if (result.paymentStatus === "paid") {
      const updated = await updateOrder(order.id, {
        status: order.status === "awaiting-payment" ? "received" : order.status,
        payment: { ...order.payment, status: "paid", reference: result.reference, paidAt: new Date().toISOString() },
      });
      if (updated) sendReceiptEmail(updated).catch(() => {});
      return updated || order;
    }
    if (result.paymentStatus === "expired") {
      return (await updateOrder(order.id, { payment: { ...order.payment, status: "expired" } })) || order;
    }
  } catch {}
  return order;
}

// A customer can only see the one order whose private link they have.
export async function GET(request, { params }) {
  let order = await getOrder(params.id);
  if (!order) return json({ error: "Order not found." }, 404);
  order = await confirmStripePayment(order);
  return json({
    id: order.id,
    number: order.number,
    status: order.status,
    fulfilment: order.fulfilment,
    createdAt: order.createdAt,
    firstName: order.customer.name.split(" ")[0],
    lines: order.lines,
    subtotalPence: order.subtotalPence,
    deliveryFeePence: order.deliveryFeePence,
    totalPence: order.totalPence,
    payment: { method: order.payment.method, status: order.payment.status },
  });
}

// POST = "pay now" for an order whose card payment was not finished
// (customer closed the Stripe page, or the card was declined and they want to retry).
export async function POST(request, { params }) {
  const order = await getOrder(params.id);
  if (!order) return json({ error: "Order not found." }, 404);
  if (order.payment?.method !== "card" || order.payment?.status === "paid" || order.payment?.status === "demo-paid") {
    return json({ error: "This order does not need a card payment." }, 400);
  }
  if (cardMode() !== "stripe") return json({ error: "Card payments are not available right now. Please call the shop." }, 400);
  try {
    const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
    const session = await createStripeCheckout({ order, origin });
    await updateOrder(order.id, {
      status: "awaiting-payment",
      payment: { ...order.payment, status: "pending", sessionId: session.sessionId },
    });
    return json({ checkoutUrl: session.url });
  } catch (error) {
    console.error("Could not restart Stripe payment", error);
    return json({ error: "Payment could not be started. Please try again or call the shop." }, 502);
  }
}
