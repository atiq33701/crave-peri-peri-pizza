import crypto from "crypto";
import { json, rateLimited, clientIp } from "@/lib/http";
import { priceBasket } from "@/lib/pricing";
import { isOpenAt, nextOpeningText } from "@/lib/hours";
import { saveOrder, updateOrder, recordCustomerFromOrder } from "@/lib/store";
import { takeCardPayment, cardMode, createStripeCheckout } from "@/lib/payments";
import { sendReceiptEmail } from "@/lib/notify";

export const dynamic = "force-dynamic";

const clean = (value, max) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);

function validateCustomer(input, fulfilment) {
  const customer = {
    name: clean(input?.name, 80),
    phone: clean(input?.phone, 20),
    email: clean(input?.email, 120),
    address: clean(input?.address, 160),
    town: clean(input?.town, 60),
    postcode: clean(input?.postcode, 10).toUpperCase(),
    notes: clean(input?.notes, 300),
  };
  const errors = {};
  if (customer.name.length < 2) errors.name = "Please enter your name.";
  const digits = customer.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13 || !/^[+\d][\d\s()+-]*$/.test(customer.phone)) {
    errors.phone = "Please enter a valid phone number.";
  }
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    errors.email = "That email address does not look right.";
  }
  if (fulfilment === "delivery") {
    if (customer.address.length < 5) errors.address = "Please enter your full address.";
    if (customer.town.length < 2) errors.town = "Please enter your town.";
    if (!/^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/.test(customer.postcode)) errors.postcode = "Please enter a valid UK postcode.";
  }
  return { customer, errors };
}

export async function POST(request) {
  if (rateLimited(`order:${clientIp(request)}`, 10, 10 * 60 * 1000)) {
    return json({ error: "Too many orders from this device. Please try again in a few minutes." }, 429);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ error: "Invalid request." }, 400);
  }

  if (body?.website) return json({ error: "Invalid request." }, 400); // spam trap field

  if (!isOpenAt()) {
    return json({ error: `We're closed at the moment. Online ordering resumes ${nextOpeningText()}.`, closed: true }, 409);
  }

  const fulfilment = body?.fulfilment === "delivery" ? "delivery" : body?.fulfilment === "collection" ? "collection" : null;
  if (!fulfilment) return json({ error: "Please choose delivery or collection." }, 400);

  const { customer, errors } = validateCustomer(body.customer, fulfilment);
  if (Object.keys(errors).length) return json({ error: "Please check your details.", fields: errors }, 400);

  const basket = priceBasket(body.lines, fulfilment);
  if (basket.error) return json({ error: basket.error }, 400);

  const method = body?.payment?.method;
  if (method !== "cash" && method !== "card") return json({ error: "Please choose how you would like to pay." }, 400);
  if (body.payment?.card && ("number" in body.payment.card || "cvc" in body.payment.card)) {
    // Card numbers must never reach our server.
    return json({ error: "Card details must not be sent to the website." }, 400);
  }
  if (method === "card" && cardMode() === "off") {
    return json({ error: "Card payments are not available yet. Please choose cash.", field: "payment" }, 400);
  }

  const id = crypto.randomBytes(12).toString("hex");
  const number = `CR-${(parseInt(id.slice(0, 7), 16) % 90000) + 10000}`;
  const mode = cardMode();

  // Cash: the order goes straight to the shop, marked NOT PAID.
  // Card (Stripe): the order is saved as "awaiting-payment" and only reaches the
  // shop once Stripe confirms the money. Card (demo): paid instantly, for testing.
  let payment = { method: "cash", status: "not-paid" };
  let status = "received";
  if (method === "card" && mode === "demo") {
    const result = await takeCardPayment({ orderId: id });
    if (!result.ok) return json({ error: result.error || "Your card payment was not accepted.", field: "payment" }, 402);
    payment = { method: "card", status: "demo-paid", reference: result.reference };
  } else if (method === "card") {
    payment = { method: "card", status: "pending" };
    status = "awaiting-payment";
  }

  const now = new Date().toISOString();
  const order = {
    id,
    number,
    status,
    fulfilment,
    customer,
    lines: basket.lines,
    subtotalPence: basket.subtotalPence,
    deliveryFeePence: basket.deliveryFeePence,
    totalPence: basket.totalPence,
    payment,
    createdAt: now,
    updatedAt: now,
  };

  try {
    await saveOrder(order);
  } catch (error) {
    console.error("Could not save order", error);
    return json({ error: "We could not save your order. Please try again or call us." }, 500);
  }

  recordCustomerFromOrder(order).catch(() => {});

  if (method === "card" && mode === "stripe") {
    try {
      const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(request.url).origin;
      const session = await createStripeCheckout({ order, origin });
      await updateOrder(id, { payment: { ...payment, sessionId: session.sessionId } });
      return json({ id, number, checkoutUrl: session.url }, 201);
    } catch (error) {
      console.error("Could not start Stripe payment", error);
      await updateOrder(id, { status: "cancelled", payment: { ...payment, status: "failed" } }).catch(() => {});
      return json({ error: "Card payment could not be started. Please try again or choose cash.", field: "payment" }, 502);
    }
  }

  sendReceiptEmail(order).catch(() => {});
  return json({ id, number }, 201);
}
