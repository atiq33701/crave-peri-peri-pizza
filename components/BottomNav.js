"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info, LayoutGrid, Receipt, Star, User, UtensilsCrossed } from "lucide-react";
import { reviewsLink } from "@/app/site";

// Phone-only bar fixed to the bottom of the screen (hidden from 768px up).
// Same options as the reference site's mobile bar.
const items = [
  { label: "Order Now", href: "/", Icon: UtensilsCrossed, match: ["/", "/menu"] },
  { label: "About", href: "/about", Icon: Info, match: ["/about"] },
  { label: "Orders", href: "/cart", Icon: Receipt, match: ["/cart", "/checkout", "/order"] },
  { label: "Reviews", href: reviewsLink(), Icon: Star, external: true, match: [] },
  { label: "My Account", href: "/account", Icon: User, match: ["/account"] },
  { label: "More", href: "/more", Icon: LayoutGrid, match: ["/more", "/gallery", "/contact"] },
];

export default function BottomNav() {
  const pathname = usePathname() || "/";
  if (pathname.startsWith("/admin")) return null;

  const isActive = (match) => match.some((m) => (m === "/" ? pathname === "/" : pathname === m || pathname.startsWith(`${m}/`)));

  return (
    <nav aria-label="Bottom navigation" className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-800 bg-black text-white md:hidden">
      <ul className="grid grid-cols-6 pb-[env(safe-area-inset-bottom)]">
        {items.map(({ label, href, Icon, external, match }) => {
          const active = isActive(match);
          const classes = `flex h-16 flex-col items-center justify-center gap-1 border-t-4 px-0.5 text-center text-[10px] font-semibold leading-tight ${
            active ? "border-[#e8322f] text-[#e8322f]" : "border-transparent text-white"
          }`;
          return (
            <li key={label}>
              {external ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className={classes}>
                  <Icon size={21} />
                  {label}
                </a>
              ) : (
                <Link href={href} aria-current={active ? "page" : undefined} className={classes}>
                  <Icon size={21} />
                  {label}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
