// Edit this file to change the restaurant details used across the whole website.
// Details taken from the Google Business Profile. Email is still a placeholder: replace it when known.
  // Website: https://craveperiperipizza.co.uk/

import { hoursRows } from "@/lib/hours";

export const site = {
  website: "https://craveperiperipizza.co.uk/",
  rating: "4.5",
  reviewCount: 131,
  priceRange: "£10–20",
  name: "Crave Pizza & Grill",
  tagline: "Peri Peri • Pizza • Grill & Kebab",
  address: "45a Leeming St, Mansfield NG18 1NB, United Kingdom",
  phoneDisplay: "01623 761144",
  phoneLink: "+441623761144",
  // WhatsApp number: country code + number, digits only (no + or spaces)
  whatsappNumber: "441623761144",
  whatsappMessage: "Hello Crave Pizza & Grill, I have a question.",
  // Opening hours are set in lib/config.js
  hours: hoursRows(),
};

// Header navigation, matching the reference site: Order Now, About, Orders, Reviews, More.
export const navLinks = [
  { label: "Order Now", href: "/" },
  { label: "About", href: "/about" },
  { label: "Orders", href: "/cart" },
  { label: "Reviews", href: "reviews", external: true },
  { label: "More", href: "/more" },
];

// Extra links that live under "More".
export const moreLinks = [
  { label: "Gallery", href: "/gallery" },
  { label: "Contact Us", href: "/contact" },
  { label: "Allergy Information", href: "/contact" },
  { label: "Opening Hours", href: "/about" },
];

export function whatsappLink(message = site.whatsappMessage) {
  return `https://wa.me/${site.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

// Opens the shop's Google listing, where the reviews are.
export function reviewsLink() {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${site.name} ${site.address}`)}`;
}

export function mapsLink() {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address)}`;
}
