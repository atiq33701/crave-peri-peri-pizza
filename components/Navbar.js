"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Info, LayoutGrid, Menu, Receipt, ShoppingCart, Star, UtensilsCrossed, X } from "lucide-react";
import { site, moreLinks, reviewsLink } from "@/app/site";
import { useCart } from "@/components/CartProvider";

function CartLink({ className = "", onClick }) {
  const { count } = useCart();
  return (
    <Link href="/cart" onClick={onClick} aria-label={`Cart, ${count} items`} className={`relative flex items-center gap-2 ${className}`}>
      <ShoppingCart size={22} />
      {count > 0 && (
        <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-extrabold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}

const linkClasses = "flex items-center gap-2 text-sm font-semibold transition hover:text-gold";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  useEffect(() => {
    function onDocClick(event) {
      if (moreRef.current && !moreRef.current.contains(event.target)) setMoreOpen(false);
    }
    document.addEventListener("click", onDocClick);
    return () => document.removeEventListener("click", onDocClick);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-800 bg-black text-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setIsOpen(false)}>
          <img src="/images/logo.svg" alt={`${site.name} logo`} className="h-10 w-10 rounded-lg" />
          <span className="text-base font-extrabold leading-tight sm:text-lg">{site.name}</span>
        </Link>

        {/* Same options as the reference site: Order Now, About, Orders, Reviews, More */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main">
          <Link href="/" className={linkClasses}>
            <UtensilsCrossed size={17} /> Order Now
          </Link>
          <Link href="/about" className={linkClasses}>
            <Info size={17} /> About
          </Link>
          <Link href="/cart" className={linkClasses}>
            <Receipt size={17} /> Orders
          </Link>
          <a href={reviewsLink()} target="_blank" rel="noopener noreferrer" className={linkClasses}>
            <Star size={17} /> Reviews
          </a>
          <span className="relative" ref={moreRef}>
            <button type="button" aria-haspopup="true" aria-expanded={moreOpen} onClick={() => setMoreOpen((v) => !v)} className={linkClasses}>
              <LayoutGrid size={17} /> More <ChevronDown size={15} className={moreOpen ? "rotate-180 transition" : "transition"} />
            </button>
            {moreOpen && (
              <span className="absolute right-0 top-full z-50 mt-3 block w-56 rounded-xl bg-white py-2 text-neutral-900 shadow-2xl ring-1 ring-black/10">
                {moreLinks.map((link) => (
                  <Link key={link.label} href={link.href} onClick={() => setMoreOpen(false)} className="block px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100">
                    {link.label}
                  </Link>
                ))}
              </span>
            )}
          </span>
          <CartLink className="transition hover:text-gold" />
        </nav>

        <div className="flex items-center gap-3 md:hidden">
          <CartLink onClick={() => setIsOpen(false)} />
          <button
            type="button"
            className="rounded-md p-2"
            aria-label={isOpen ? "Close menu" : "Open menu"}
            aria-expanded={isOpen}
            onClick={() => setIsOpen((open) => !open)}
          >
            {isOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>
      </div>

      {isOpen && (
        <nav className="border-t border-neutral-800 bg-black px-4 pb-4 md:hidden" aria-label="Mobile">
          <Link href="/" onClick={() => setIsOpen(false)} className="block border-b border-neutral-800 py-3 text-base font-semibold hover:text-gold">Order Now</Link>
          <Link href="/about" onClick={() => setIsOpen(false)} className="block border-b border-neutral-800 py-3 text-base font-semibold hover:text-gold">About</Link>
          <Link href="/cart" onClick={() => setIsOpen(false)} className="block border-b border-neutral-800 py-3 text-base font-semibold hover:text-gold">Orders</Link>
          <a href={reviewsLink()} target="_blank" rel="noopener noreferrer" className="block border-b border-neutral-800 py-3 text-base font-semibold hover:text-gold">Reviews</a>
          {moreLinks.map((link) => (
            <Link key={link.label} href={link.href} onClick={() => setIsOpen(false)} className="block border-b border-neutral-800 py-3 text-base font-semibold hover:text-gold">
              {link.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
