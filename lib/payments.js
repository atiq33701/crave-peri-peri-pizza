// Card payments via Stripe Checkout.
//
// How it works:
//   - The customer never types card details into this website. At checkout they are
//     sent to Stripe's own secure payment page (a Stripe-hosted link), they pay there,
//     and Stripe sends them back to their order page on this website.
//   - Stripe itself checks the card: fake cards, declined cards and cards with no
//     money are rejected by Stripe / the customer's bank on that page. The order is
//     only marked PAID after Stripe confirms the money was taken.
//   - Money goes from Stripe straight to the bank account connected inside the
//     shop's own Stripe account. This website never sees or stores card numbers.
//
// Setup (environment variables):
//   STRIPE_SECRET_KEY      the shop's Stripe secret key (starts sk_live_ or sk_test_)
//   STRIPE_WEBHOOK_SECRET  optional but recommended (starts whsec_) - see README
//
// Modes:
//   "stripe"  STRIPE_SECRET_KEY is set: real payments through Stripe Checkout
//   "demo"    development only (DEMO_CARD_PAYMENTS=true): pretends payment worked
//   "off"     no keys: the card option is disabled on the checkout page

export function cardMode() {
  if (process.env.STRIPE_SECRET_KEY) return "stripe";
  if (process.env.NODE_ENV !== "production" && process.env.DEMO_CARD_PAYMENTS === "true") return "demo";
  return "off";
}

const STRIPE_API = "https://api.stripe.com/v1";

async function stripeRequest(path, { method = "GET", form } = {}) {
  const response = await fetch(`${STRIPE_API}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      ...(form ? { "Content-Type": "application/x-www-form-urlencoded" } : {}),
    },
    body: form ? new URLSearchParams(form).toString() : undefined,
    cache: "no-store",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `Stripe error (${response.status})`;
    throw new Error(message);
  }
  return data;
}

// Creates a Stripe Checkout session for an order and returns { sessionId, url }.
// The customer pays on Stripe's page; success/cancel bring them back to the order page.
export async function createStripeCheckout({ order, origin }) {
  const session = await stripeRequest("/checkout/sessions", {
    method: "POST",
    form: {
      mode: "payment",
      success_url: `${origin}/order/${order.id}?paid=1`,
      cancel_url: `${origin}/order/${order.id}?cancelled=1`,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "gbp",
      "line_items[0][price_data][unit_amount]": String(order.totalPence),
      "line_items[0][price_data][product_data][name]": `Crave Pizza & Grill - Order ${order.number}`,
      "metadata[order_id]": order.id,
      "payment_intent_data[metadata][order_id]": order.id,
      ...(order.customer?.email ? { customer_email: order.customer.email } : {}),
    },
  });
  return { sessionId: session.id, url: session.url };
}

// Reads a Checkout session back from Stripe.
// Returns { paymentStatus: "paid" | "unpaid" | "expired", reference }.
export async function getStripeSession(sessionId) {
  const session = await stripeRequest(`/checkout/sessions/${encodeURIComponent(sessionId)}`);
  if (session.status === "expired") return { paymentStatus: "expired", reference: null };
  return {
    paymentStatus: session.payment_status === "paid" ? "paid" : "unpaid",
    reference: typeof session.payment_intent === "string" ? session.payment_intent : null,
  };
}

// Verifies a Stripe webhook signature (used by /api/stripe/webhook).
export async function verifyStripeSignature(rawBody, signatureHeader) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret || !signatureHeader) return false;
  const parts = Object.fromEntries(
    String(signatureHeader).split(",").map((piece) => {
      const idx = piece.indexOf("=");
      return [piece.slice(0, idx).trim(), piece.slice(idx + 1).trim()];
    })
  );
  const timestamp = parts.t;
  const signature = parts.v1;
  if (!timestamp || !signature) return false;
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false; // 5 minute tolerance
  const crypto = await import("crypto");
  const expected = crypto.createHmac("sha256", secret).update(`${timestamp}.${rawBody}`).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(signature);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Demo mode only: pretends the payment worked so the flow can be tested locally.
export async function takeCardPayment({ orderId }) {
  if (cardMode() === "demo") return { ok: true, reference: `demo_${orderId}`, demo: true };
  return { ok: false, error: "Card payments are not connected yet. Please choose cash." };
}
