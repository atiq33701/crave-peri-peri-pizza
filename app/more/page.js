import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { moreLinks, reviewsLink, site } from "@/app/site";

export const metadata = {
  title: "More",
  description: `More from ${site.name}: gallery, contact, allergy information and opening hours.`,
};

const rows = [
  ...moreLinks,
  { label: "Reviews", href: reviewsLink(), external: true },
  { label: "My Account", href: "/account" },
  { label: "Terms and Conditions", href: "/terms" },
  { label: "Privacy Policy", href: "/privacy" },
];

export default function MorePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-extrabold">More</h1>
      <ul className="mt-6 divide-y divide-neutral-200 rounded-2xl bg-white shadow-sm">
        {rows.map((row) => (
          <li key={row.label}>
            {row.external ? (
              <a href={row.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between px-5 py-4 font-semibold hover:bg-neutral-50">
                {row.label} <ChevronRight size={18} className="text-neutral-400" />
              </a>
            ) : (
              <Link href={row.href} className="flex items-center justify-between px-5 py-4 font-semibold hover:bg-neutral-50">
                {row.label} <ChevronRight size={18} className="text-neutral-400" />
              </Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
