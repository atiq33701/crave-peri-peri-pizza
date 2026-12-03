"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { formatPence } from "@/lib/menuData";
import { optionSummary } from "@/components/CartProvider";
import { site } from "@/app/site";
import { whatsappLink } from "@/app/site";

const STEPS = {
  delivery: [["received", "Order received"], ["preparing", "Being prepared"], ["out-for-delivery", "Out for delivery"], ["completed", "Delivered"]],
  collection: [["received", "Order received"], ["preparing", "Being prepared"], ["ready", "Ready to collect"], ["completed", "Collected"]],
};

export default function OrderClient({ id }) {
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState("");

  async function payNow() {
    setPaying(true);
    setPayError("");
    try {
      const response = await fetch(`/api/orders/${id}`, { method: "POST" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || !data.checkoutUrl) {
        setPayError(data.error || "Payment could not be started. Please call the shop.");
        setPaying(false);
        return;
      }
      window.location.href = data.checkoutUrl;
    } catch {
      setPayError("We could not reach the payment page. Please try again.");
      setPaying(false);
    }
  }

  useEffect(() => {
    let stop = false;
    async function load() {
      try {
        const response = await fetch(`/api/orders/${id}`, { cache: "no-store" });
        if (response.status === 404) {
          if (!stop) setError("We could not find this order. Please check your link or call us.");
          return;
        }
        const data = await response.json();
        if (!stop) setOrder(data);
      } catch {}
    }
    load();
    const timer = setInterval(load, 10000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [id]);

  if (error) return <p className="mx-auto max-w-xl px-4 py-16 text-center font-semibold">{error}</p>;
  if (!order) return <p className="mx-auto max-w-xl px-4 py-16 text-center text-neutral-500">Loading your order...</p>;

  const steps = STEPS[order.fulfilment];
  const cancelled = order.status === "cancelled";
  const awaitingPayment = order.status === "awaiting-payment" || (order.payment.method === "card" && (order.payment.status === "pending" || order.payment.status === "expired"));
  const currentIndex = steps.findIndex(([key]) => key === order.status);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <div className="rounded-2xl bg-white p-6 shadow-sm">
        <p className="text-sm font-bold uppercase tracking-widest text-brand">Thank you, {order.firstName}!</p>
        <h2 className="mt-1 text-2xl font-extrabold">Order {order.number}</h2>
        <p className="mt-1 text-sm text-neutral-600">
          {order.fulfilment === "delivery" ? "Delivery" : "Collection"} · Placed {new Date(order.createdAt).toLocaleString("en-GB", { timeZone: "Europe/London", dateStyle: "medium", timeStyle: "short" })}
        </p>

        {awaitingPayment && !cancelled ? (
          <div className="mt-6 rounded-lg bg-amber-50 p-4">
            <p className="text-sm font-bold text-amber-900">Your card payment has not been completed, so this order has not been sent to the shop yet.</p>
            <p className="mt-1 text-sm text-amber-800">If your card was declined, no money was taken. You can try again with the same card or a different one.</p>
            {payError && <p role="alert" className="mt-2 text-sm font-semibold text-red-700">{payError}</p>}
            <button type="button" onClick={payNow} disabled={paying} className="mt-3 w-full rounded-md bg-[#e8322f] px-6 py-3.5 text-sm font-bold uppercase tracking-wide text-white hover:opacity-90 disabled:opacity-50">
              {paying ? "Opening secure payment..." : `Pay ${formatPence(order.totalPence)} now`}
            </button>
            <p className="mt-2 text-center text-xs text-amber-800">Rather pay cash? Call us on {site.phoneDisplay} and we will change this order for you.</p>
          </div>
        ) : cancelled ? (
          <p className="mt-6 rounded-lg bg-red-50 p-4 text-sm font-semibold text-red-700">
            This order was cancelled. Please call us on {site.phoneDisplay} if you have any questions.
          </p>
        ) : (
          <ol className="mt-6 space-y-4">
            {steps.map(([key, label], index) => {
              const done = index <= currentIndex;
              return (
                <li key={key} className="flex items-center gap-3">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-green-600 text-white" : "bg-neutral-200 text-neutral-500"}`}>
                    {done ? <Check size={16} /> : index + 1}
                  </span>
                  <span className={`text-sm ${index === currentIndex ? "font-extrabold" : done ? "font-semibold" : "text-neutral-500"}`}>{label}</span>
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-4 text-xs text-neutral-500">This page updates by itself. Keep this link to check on your order.</p>
      </div>

      <div className="mt-6 rounded-2xl bg-white p-6 shadow-sm">
        <h3 className="text-lg font-extrabold">Your items</h3>
        <ul className="mt-3 divide-y divide-neutral-100 text-sm">
          {order.lines.map((line, index) => (
            <li key={index} className="flex justify-between gap-3 py-2">
              <span className="min-w-0">
                <span className="font-semibold">{line.qty} x {line.name}</span>
                {optionSummary(line.options).map((t) => <span key={t} className="block text-xs text-neutral-500">{t}</span>)}
              </span>
              <span className="shrink-0 font-semibold">{formatPence(line.lineTotalPence)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-3 space-y-1 border-t border-neutral-200 pt-3 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatPence(order.subtotalPence)}</dd></div>
          {order.deliveryFeePence > 0 && <div className="flex justify-between"><dt>Delivery</dt><dd>{formatPence(order.deliveryFeePence)}</dd></div>}
          <div className="flex justify-between text-lg font-extrabold"><dt>Total</dt><dd>{formatPence(order.totalPence)}</dd></div>
          <div className="flex justify-between text-neutral-600"><dt>Payment</dt><dd>{order.payment.method === "card" ? (order.payment.status === "paid" || order.payment.status === "demo-paid" ? "PAID - by card" : "NOT PAID - card payment not completed") : order.fulfilment === "delivery" ? "NOT PAID - cash on delivery" : "NOT PAID - cash on collection"}</dd></div>
        </dl>
      </div>

      <p className="mt-6 text-center text-sm">
        Problem with your order? Call <a href={whatsappLink()}
            target="_blank"
            rel="noopener noreferrer" className="font-bold underline">{site.phoneDisplay}</a>.
      </p>
      <p className="mt-3 text-center"><Link href="/" className="text-sm font-semibold underline">Back to the menu</Link></p>
    </div>
  );
}
