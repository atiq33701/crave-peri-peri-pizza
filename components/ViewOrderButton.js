"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardList } from "lucide-react";

// "View your order" button for the cart. Checkout saves the orders placed on
// this device in localStorage ("crave_orders", newest first; "crave_last_order"
// is the single latest one kept for the My Account page). With one saved order
// the button goes straight to its live tracking page; with several it opens a
// small picker; with none it explains that, without navigating anywhere.
export function readSavedOrders() {
  let list = [];
  try {
    const saved = JSON.parse(localStorage.getItem("crave_orders") || "[]");
    if (Array.isArray(saved)) list = saved.filter((id) => typeof id === "string" && id);
  } catch {}
  if (list.length === 0) {
    try {
      const last = localStorage.getItem("crave_last_order");
      if (last) list = [last];
    } catch {}
  }
  return list;
}

export default function ViewOrderButton({ className = "" }) {
  const router = useRouter();
  const [orders, setOrders] = useState([]);
  const [showList, setShowList] = useState(false);
  const [showNote, setShowNote] = useState(false);

  useEffect(() => {
    setOrders(readSavedOrders());
  }, []);

  function handleClick() {
    const list = readSavedOrders();
    setOrders(list);
    if (list.length === 0) {
      setShowList(false);
      setShowNote(true);
      return;
    }
    setShowNote(false);
    if (list.length === 1) {
      router.push(`/order/${list[0]}`);
      return;
    }
    setShowList((value) => !value);
  }

  return (
    <div className={className}>
      <button
        type="button"
        onClick={handleClick}
        className="flex w-full items-center justify-center gap-2 rounded-md bg-neutral-900 px-6 py-3.5 text-sm font-bold text-white hover:bg-neutral-700"
      >
        <ClipboardList size={18} />
        View your order
      </button>
      {showNote && (
        <p className="mt-3 rounded-md bg-amber-50 px-4 py-3 text-center text-sm font-semibold text-amber-900">
          You haven&apos;t placed an order yet on this device. When you do, you can track it here.
        </p>
      )}
      {showList && orders.length > 1 && (
        <div className="mt-3 rounded-md border border-neutral-200 bg-white p-2 text-left shadow-sm">
          <p className="px-2 pb-1 pt-1 text-xs font-bold uppercase tracking-wide text-neutral-500">Your recent orders</p>
          {orders.map((id) => (
            <Link
              key={id}
              href={`/order/${id}`}
              className="block rounded px-2 py-2 text-sm font-semibold hover:bg-neutral-100"
            >
              Order {id}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
