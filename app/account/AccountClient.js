"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Receipt, ShoppingCart, User } from "lucide-react";
import { site } from "@/app/site";

// There is no sign-in on this site: your orders are placed as a guest and the
// most recent one is remembered on this device.
export default function AccountClient() {
  const [lastOrder, setLastOrder] = useState(null);

  useEffect(() => {
    try {
      setLastOrder(localStorage.getItem("crave_last_order"));
    } catch {}
  }, []);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="flex items-center gap-3 text-2xl font-extrabold">
        <User size={26} /> My Account
      </h1>
      <p className="mt-3 text-sm leading-6 text-neutral-600">
        You order from {site.name} as a guest, so there is no password to remember. Your most
        recent order on this phone or computer is kept here for you.
      </p>

      <div className="mt-8 space-y-3">
        {lastOrder ? (
          <Link href={`/order/${lastOrder}`} className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md">
            <span className="flex items-center gap-3 font-bold">
              <Receipt size={20} /> Your last order
            </span>
            <span className="text-sm font-semibold text-brand">View status</span>
          </Link>
        ) : (
          <p className="rounded-2xl bg-white p-5 text-sm text-neutral-600 shadow-sm">
            No orders on this device yet. When you place an order, it will appear here.
          </p>
        )}
        <Link href="/cart" className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md">
          <span className="flex items-center gap-3 font-bold">
            <ShoppingCart size={20} /> Your basket
          </span>
          <span className="text-sm font-semibold text-brand">Open</span>
        </Link>
        <Link href="/" className="flex items-center justify-between rounded-2xl bg-white p-5 shadow-sm transition hover:shadow-md">
          <span className="flex items-center gap-3 font-bold">
            <Receipt size={20} /> Order food
          </span>
          <span className="text-sm font-semibold text-brand">See the menu</span>
        </Link>
      </div>
    </div>
  );
}
