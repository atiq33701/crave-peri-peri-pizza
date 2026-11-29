"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Car, MapPin, ShoppingBag, Star, Users } from "lucide-react";
import { site } from "@/app/site";
import { useShopStatus } from "./useShopStatus";

export const FULFILMENT_KEY = "crave_fulfilment_v1";

// Top of the ordering page: food banner, shop details, Delivery / Pickup choice and the closed notice.
export default function MenuHero() {
  const { ready, open, next } = useShopStatus();
  const [mode, setMode] = useState("delivery");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(FULFILMENT_KEY);
      if (saved === "delivery" || saved === "collection") setMode(saved);
    } catch {}
  }, []);

  function choose(value) {
    if (!open) return;
    setMode(value);
    try {
      localStorage.setItem(FULFILMENT_KEY, value);
    } catch {}
  }

  const options = [
    { value: "delivery", label: "Delivery", time: "25 mins", Icon: Car },
    { value: "collection", label: "Pickup", time: "10 mins", Icon: ShoppingBag },
  ];

  return (
    <section aria-label="Shop details">
      <div className="relative h-44 w-full overflow-hidden bg-black sm:h-64">
        <img src="/images/wallpaper.webp" alt="Pizza, burgers and garlic bread at Crave Pizza & Grill" className="h-full w-full object-cover object-center" />
      </div>

      <div className="mx-auto -mt-12 max-w-6xl px-4 sm:-mt-16 relative">
        <div className="overflow-hidden rounded-2xl bg-white shadow-xl">
          <div className="p-5 sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-extrabold sm:text-3xl">{site.name}</h1>
                <p className="mt-2 flex items-start gap-2 text-sm text-neutral-600">
                  <MapPin size={16} className="mt-0.5 shrink-0" />
                  {site.address}
                </p>
              </div>
              <div className="shrink-0 text-right text-sm">
                <Link href="/contact" className="font-semibold text-sky-700 hover:underline">Info</Link>
                <p className="mt-2 flex items-center justify-end gap-1 font-bold">
                  <Star size={15} className="fill-yellow-400 text-yellow-400" />
                  {site.rating} <span className="font-normal text-neutral-500">({site.reviewCount}) · {site.priceRange}</span>
                </p>
              </div>
            </div>

            <div role="radiogroup" aria-label="Delivery or pickup" className="mt-5 inline-flex rounded-full bg-neutral-200 p-1">
              {options.map(({ value, label, time, Icon }) => {
                const active = mode === value;
                return (
                  <button
                    key={value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => choose(value)}
                    disabled={ready && !open}
                    className={`flex min-w-[8rem] items-center justify-center gap-2 rounded-full px-5 py-2 text-left leading-tight transition disabled:cursor-not-allowed ${active ? "bg-white shadow" : "text-neutral-700"}`}
                  >
                    <Icon size={18} />
                    <span>
                      <span className="block text-sm font-bold">{label}</span>
                      <span className="block text-[11px]">{ready && !open ? "Closed" : time}</span>
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => document.getElementById("cat-pizzas")?.scrollIntoView({ behavior: "smooth", block: "start" })}
              className="mt-5 inline-flex items-center gap-2 rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold transition hover:bg-neutral-50 sm:ml-3"
            >
              <Users size={17} />
              Group Order
            </button>
          </div>

          {ready && !open && (
            <div role="status" className="flex items-center justify-center gap-3 bg-red-100 px-4 py-5 text-center text-sm font-bold text-neutral-900">
              <span className="rounded bg-red-600 px-2 py-0.5 text-xs font-extrabold uppercase text-white">Closed</span>
              <span>We&apos;re closed for online ordering at the moment. Online ordering resumes {next}.</span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
