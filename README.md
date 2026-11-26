# Crave Pizza & Grill — Online Ordering Website

A complete takeaway ordering website for **Crave Pizza & Grill**, built with Next.js.
Customers can browse the full menu, customise items (pizza size, base, crust, extras),
add them to a basket, and place delivery or pickup orders online.

## Features

- **Full menu** — 13 categories, 127 items with prices and options, matching the shop's menu
- **Item customisation** — required pizza size (10" / 12" / 16"), base, crust, extra cheese and toppings; salad & sauce choices on burgers, wraps and kebabs
- **Every menu item has its own photo** — transparent food cutouts, one per item, no repeats
- **Basket & checkout** — Foodhub-style basket, delivery / pickup toggle, order placement
- **Offers** — "Get 20% OFF on orders over £15" banner, Recommended items row
- **Info panel** — Google rating 4.5 (131) · £10–20
- **Pages** — Order Now, About, Orders, Reviews, More, Gallery, Contact Us, Allergy Information, Opening Hours, My Account
- **Mobile friendly** — responsive layout with a mobile bottom navigation bar
- **Admin area** — view and manage incoming orders (`/admin`)
- **Optimised images** — all photos are WebP format; the whole `public` folder is only ~7 MB

## Tech Stack

- Next.js 14.2 (App Router)
- React 18
- Tailwind CSS 3.4
- MongoDB (orders storage)
- Lucide icons

## Getting Started

### 1. Install dependencies

npm install

### 2. Set up environment variables

Create a file named `.env.local` in the project root:

MONGODB_URI=your-mongodb-connection-string
MONGODB_DB=your-database-name
ADMIN_PASSWORD=your-admin-password
DEMO_CARD_PAYMENTS=true

### 3. Run the development server

npm run dev

Open http://localhost:3000 in your browser.

### 4. Build for production

npm run build
npm run start

## Project Structure

app/          Pages (home/menu, about, cart, checkout, gallery, account, admin, ...)
components/   Navbar, Footer, ItemModal, CartProvider, BottomNav, ...
lib/          Menu data, pricing, opening hours, payments, order store
public/       Images (WebP food cutouts, wallpaper, logo)

## Menu Data

The complete menu lives in `lib/menuData.js`:

- `categories` — all 13 categories and their items, prices and option groups
- `MENU_PHOTOS` — one photo per item; an item with no entry shows no photo
  (a photo is never shared between two different items)

To change a price, name or photo, edit that file only — the menu pages,
basket and checkout all update automatically.

## Opening Hours

Opening hours and the open/closed logic live in `lib/hours.js` and `app/site.js`.
The shop opens in the afternoon/evening and closes late night (up to 4am on weekends).

## Notes

- Food photos are transparent cutouts stored in `public/images/drive/` as `.webp` files.
- There are no unused images in `public/` — every file there is used by the site.