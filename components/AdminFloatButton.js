"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";

// Floating shortcut to the orders dashboard, fixed in the bottom-left corner
// (the WhatsApp button sits bottom-right). It only appears when the admin is
// already logged in on this browser — checked with /api/admin/session — so
// customers never see it. After one normal login at /admin, the shop no longer
// has to type the address on this device.
export default function AdminFloatButton() {
  const [loggedIn, setLoggedIn] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/session", { cache: "no-store" })
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) setLoggedIn(Boolean(data && data.loggedIn));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  if (!loggedIn) return null;

  return (
    <Link
      href="/admin"
      aria-label="Open the orders dashboard"
      title="Orders dashboard"
      className="fixed bottom-20 left-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-white shadow-lg transition hover:scale-105 hover:bg-neutral-700 md:bottom-5 md:left-5"
    >
      <Bell size={26} />
    </Link>
  );
}
