"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Percent, ShoppingCart, ThumbsUp } from "lucide-react";
import { categories, findItem, recommendedIds, slug, formatPence, toPence } from "@/lib/menuData";
import { useCart } from "@/components/CartProvider";
import ItemModal from "@/components/ItemModal";
import MenuHero from "@/components/MenuHero";

const price = (item) => (toPence(item.price) / 100).toFixed(2);

const recommended = recommendedIds.map((id) => findItem(id)).filter(Boolean);

export default function MenuClient() {
  const [activeSlug, setActiveSlug] = useState(slug(categories[0].title));
  const [selected, setSelected] = useState(null);
  const chipRefs = useRef({});
  const sideNavRef = useRef(null);
  const sideRefs = useRef({});
  const lockUntil = useRef(0);
  const { count, subtotalPence, toast } = useCart();

  // Highlight the category that is currently on screen while the page scrolls.
  useEffect(() => {
    const sections = categories.map((c) => document.getElementById(`cat-${slug(c.title)}`)).filter(Boolean);
    const observer = new IntersectionObserver(
      (entries) => {
        if (Date.now() < lockUntil.current) return;
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length) setActiveSlug(visible[0].target.id.replace("cat-", ""));
      },
      { rootMargin: "-140px 0px -60% 0px", threshold: 0 }
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  // Open the right category when someone arrives with e.g. /#drinks
  useEffect(() => {
    const fromHash = window.location.hash.replace("#", "");
    if (fromHash && categories.some((c) => slug(c.title) === fromHash)) {
      setTimeout(() => goTo(fromHash, false), 100);
    }
  }, []);

  // Keep the active chip visible in the mobile category bar.
  useEffect(() => {
    chipRefs.current[activeSlug]?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [activeSlug]);

  // Keep the active category visible inside the desktop sidebar itself, so the
  // later categories (Kids Menu, Sides, Dips...) are never left off-screen in
  // the list while the page scrolls — the exact issue the client filmed.
  useEffect(() => {
    const nav = sideNavRef.current;
    const btn = sideRefs.current[activeSlug];
    if (!nav || !btn) return;
    const target = btn.offsetTop - nav.clientHeight / 2 + btn.clientHeight / 2;
    nav.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
  }, [activeSlug]);

  function goTo(tabSlug, updateHash = true) {
    lockUntil.current = Date.now() + 900;
    setActiveSlug(tabSlug);
    if (updateHash) window.history.replaceState(null, "", `#${tabSlug}`);
    document.getElementById(`cat-${tabSlug}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const closeModal = useCallback(() => setSelected(null), []);
  const openItem = (item, categoryTitle) => setSelected({ item, categoryTitle });

  return (
    <>
      <MenuHero />

      {/* Phone and tablet: one connected category bar across the top (no separate pills) */}
      <nav aria-label="Menu categories" className="sticky top-16 z-30 mt-6 bg-white shadow-md lg:mt-0 lg:hidden">
        <div className="flex overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {categories.map((c) => {
            const tabSlug = slug(c.title);
            const isActive = tabSlug === activeSlug;
            return (
              <button
                key={tabSlug}
                ref={(node) => {
                  chipRefs.current[tabSlug] = node;
                }}
                type="button"
                aria-current={isActive}
                onClick={() => goTo(tabSlug)}
                className={`shrink-0 whitespace-nowrap border-l-4 border-r border-r-neutral-200 px-4 py-3.5 text-sm font-bold ${
                  isActive ? "border-l-[#e8322f] text-[#e8322f]" : "border-l-transparent text-neutral-900"
                }`}
              >
                {c.title}
              </button>
            );
          })}
        </div>
      </nav>

      <div
        className="lg:mt-6"
        style={{
          backgroundImage: "url(/images/wallpaper.webp)",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundAttachment: "fixed",
        }}
      >
      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-28 pt-6 lg:grid-cols-[14rem_minmax(0,1fr)] lg:pt-8">
        {/* Desktop: category list down the left side */}
        <aside className="hidden lg:block">
          <nav ref={sideNavRef} aria-label="Menu categories" className="sticky top-24 max-h-[calc(100vh-7rem)] overflow-y-auto rounded-md bg-white shadow-lg [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            <ul>
              {categories.map((c) => {
                const tabSlug = slug(c.title);
                const isActive = tabSlug === activeSlug;
                return (
                  <li key={tabSlug} className="border-b border-neutral-100 last:border-b-0">
                    <button
                      ref={(node) => {
                        sideRefs.current[tabSlug] = node;
                      }}
                      type="button"
                      aria-current={isActive}
                      onClick={() => goTo(tabSlug)}
                      className={`block w-full border-l-4 px-5 py-4 text-left text-sm font-bold transition ${
                        isActive ? "border-[#e8322f] text-[#e8322f]" : "border-transparent text-neutral-900 hover:bg-neutral-50"
                      }`}
                    >
                      {c.title}
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <div className="min-w-0">
          {/* Offer banner, like the reference site */}
          <section aria-label="Current offer" className="mb-6 flex items-center gap-3 rounded-xl bg-white px-4 py-3.5 shadow-lg">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e8322f] text-white">
              <Percent size={20} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-base font-extrabold leading-tight">Get 20% OFF</span>
              <span className="block text-xs text-neutral-500">20% off on orders over £15</span>
            </span>
            <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-neutral-600">
              1 Offer <ChevronDown size={16} />
            </span>
          </section>

          {/* Recommended for you */}
          <section aria-labelledby="recommended-title" className="rounded-2xl bg-[#dff5f5] p-4 shadow-lg">
            <h2 id="recommended-title" className="flex items-center gap-2 text-base font-bold">
              <ThumbsUp size={18} className="text-sky-700" />
              Recommended for you
            </h2>
            <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {recommended.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => openItem(item, item.category)}
                    className="flex h-full min-h-[5rem] w-full flex-col justify-between rounded-xl bg-white p-3 text-left shadow-sm transition hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                  >
                    <span className="text-xs font-semibold leading-snug">{item.name}</span>
                    <span className="mt-3 text-xs text-neutral-700">{price(item)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>

          {/* Every category, one after another */}
          {categories.map((category) => {
            const tabSlug = slug(category.title);
            return (
              <section key={tabSlug} id={`cat-${tabSlug}`} aria-labelledby={`title-${tabSlug}`} className="mt-6 scroll-mt-32 rounded-2xl bg-white p-4 shadow-lg sm:p-5 lg:scroll-mt-24">
                <h2 id={`title-${tabSlug}`} className="text-xl font-extrabold uppercase">
                  {category.title}
                </h2>
                {category.note && <p className="mt-1 text-sm text-neutral-600">{category.note}</p>}

                <ul className="mt-4 grid gap-3 md:grid-cols-2">
                  {category.items.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => openItem(item, category.title)}
                        className="flex h-full min-h-[5.5rem] w-full items-stretch overflow-hidden rounded-xl bg-white text-left shadow-sm transition hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        <span className="flex min-w-0 flex-1 flex-col justify-between gap-2 p-4">
                          <span>
                            <span className="block text-base font-bold leading-snug">{item.name}</span>
                            {item.desc && <span className="mt-1 line-clamp-3 block text-sm leading-5 text-neutral-500">{item.desc}</span>}
                          </span>
                          <span className="flex items-center gap-3 text-sm font-bold">
                            <span>{price(item)}</span>
                          </span>
                        </span>
                        {item.images.length > 0 && (
                          <span className="relative block w-32 shrink-0 bg-white sm:w-40">
                            <img src={item.images[0]} alt={item.name} loading="lazy" className="absolute inset-0 h-full w-full object-contain p-2" />
                          </span>
                        )}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      </div>
      </div>

      {count > 0 && (
        <div className="fixed bottom-20 left-4 right-24 z-40 mx-auto max-w-md md:bottom-4">
          <Link
            href="/cart"
            className="flex items-center justify-between gap-3 rounded-xl bg-black px-5 py-3.5 text-sm font-bold text-white shadow-xl hover:bg-neutral-800"
          >
            <span className="flex items-center gap-2">
              <ShoppingCart size={18} />
              View cart ({count})
            </span>
            <span className="text-gold">{formatPence(subtotalPence)}</span>
          </Link>
        </div>
      )}

      {toast && (
        <div role="status" className="fixed left-1/2 top-20 z-[80] -translate-x-1/2 rounded-full bg-black px-5 py-2.5 text-sm font-semibold text-white shadow-xl">
          {toast}
        </div>
      )}

      {selected && <ItemModal key={selected.item.id} item={selected.item} categoryTitle={selected.categoryTitle} onClose={closeModal} />}
    </>
  );
}
