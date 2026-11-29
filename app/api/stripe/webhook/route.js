import { json } from "@/lib/http";
import { getOrder, updateOrder } from "@/lib/store";
import { verifyStripeSignature } from "@/lib/payments";
import { sendReceiptEmail } from "@/lib/notify";

export const dynamic = "force-dynamic";

// Stripe calls this when a payment finishes, even if the customer closed their
// browser before returning to the site. This is the backup that guarantees a
// paid order is never lost. Set the webhook in the Stripe dashboard to point at
// /api/stripe/webhook for the "checkout.session.completed" event and put its
// signing secret in STRIPE_WEBHOOK_SECRET.
export async function POST(request) {
  const rawBody = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!(await verifyStripeSignature(rawBody, signature))) {
    return json({ error: "Invalid signature." }, 400);
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return json({ error: "Invalid payload." }, 400);
  }

  const session = event?.data?.object || {};
  const orderId = session?.metadata?.order_id;

  if (orderId && (event.type === "checkout.session.completed" || event.type === "checkout.session.async_payment_succeeded")) {
    const order = await getOrder(orderId);
    if (order && session.payment_status === "paid" && order.payment?.status !== "paid") {
      const updated = await updateOrder(orderId, {
        status: order.status === "awaiting-payment" ? "received" : order.status,
        payment: {
          ...order.payment,
          status: "paid",
          reference: typeof session.payment_intent === "string" ? session.payment_intent : order.payment.reference,
          paidAt: new Date().toISOString(),
        },
      });
      if (updated) sendReceiptEmail(updated).catch(() => {});
    }
  }

  if (orderId && event.type === "checkout.session.expired") {
    const order = await getOrder(orderId);
    if (order && order.payment?.status === "pending") {
      await updateOrder(orderId, { payment: { ...order.payment, status: "expired" } });
    }
  }

  return json({ received: true });
}
