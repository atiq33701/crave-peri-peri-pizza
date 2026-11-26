import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { site, mapsLink, reviewsLink } from "@/app/site";

const APP_STORE_URL = "https://apps.apple.com/us/app/crave-pizza-grill/id6741364046";
const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.fh878848";

const customerService = [
  { label: "Order Now", href: "/" },
  { label: "Reviews", href: reviewsLink(), external: true },
  { label: "Contact Us", href: "/contact" },
  { label: "Allergy Information", href: "/contact" },
  { label: "Unsubscribe", href: "/contact" },
];

const legal = [
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Terms of use", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

function Column({ title, links }) {
  return (
    <div>
      <h3 className="text-sm font-extrabold uppercase tracking-wide text-neutral-900">{title}</h3>
      <ul className="mt-3 space-y-2.5 text-sm text-neutral-600">
        {links.map((link) => (
          <li key={link.label}>
            {link.external ? (
              <a href={link.href} target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">
                {link.label}
              </a>
            ) : (
              <Link href={link.href} className="hover:text-brand hover:underline">
                {link.label}
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}

// Footer in the style of the reference site: white, app download first,
// then the shop details with Customer Service and Legal columns.
export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white text-neutral-700">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <p className="max-w-md text-base leading-6">
            <span className="font-extrabold text-neutral-900">Download our App to</span>
            <br />
            Order faster, track live and unlock app-only deals.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download on the App Store">
              <img src="/images/app-store.svg" alt="Download on the App Store" className="h-12 w-auto" />
            </a>
            <a href={GOOGLE_PLAY_URL} target="_blank" rel="noopener noreferrer" aria-label="Get it on Google Play">
              <img src="/images/google-play.svg" alt="Get it on Google Play" className="h-12 w-auto" />
            </a>
          </div>
        </div>

        <div className="mt-10 grid gap-10 border-t border-neutral-100 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <img src="/images/logo.svg" alt={`${site.name} logo`} className="h-12 w-12 rounded-lg" />
              <span className="text-lg font-extrabold text-neutral-900">{site.name}</span>
            </div>
            <p className="mt-4 flex items-start gap-2 text-sm">
              <MapPin size={16} className="mt-0.5 shrink-0" />
              <a href={mapsLink()} target="_blank" rel="noopener noreferrer" className="hover:text-brand hover:underline">
                {site.address}
              </a>
            </p>
            <p className="mt-2 flex items-center gap-2 text-sm">
              <Phone size={16} className="shrink-0" />
              <a href={`tel:${site.phoneLink}`} className="hover:text-brand hover:underline">
                {site.phoneDisplay}
              </a>
            </p>
          </div>

          <Column title="Customer Service" links={customerService} />
          <Column title="Legal" links={legal} />

          <div>
            <h3 className="text-sm font-extrabold uppercase tracking-wide text-neutral-900">Language</h3>
            <p className="mt-3 inline-block rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-semibold">EN-GB</p>
            <p className="mt-4 text-sm text-neutral-500">{site.tagline}</p>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center gap-2 border-t border-neutral-100 pt-6 text-center text-xs text-neutral-500">
          <img src="/images/logo.svg" alt="" className="h-8 w-8 rounded-md" />
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p>If you have a food allergy, please tell us before you eat. Prices may change.</p>
        </div>
      </div>
    </footer>
  );
}
