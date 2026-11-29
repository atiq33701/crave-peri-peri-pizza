
## Going live: payments, orders dashboard & customers (added Nov 2026)

### Card payments (Stripe)
- Customers pay on **Stripe's own secure page** (they are sent there at checkout and
  returned to their order page after paying). Card details never touch this website.
- The order only appears in the shop dashboard **after Stripe confirms the money**,
  and it is marked **PAID**. Declined cards / cards with no money are rejected by
  Stripe and the bank on the Stripe page - no payment is taken and no order is sent
  to the shop. Cash orders are marked **NOT PAID** on the dashboard and the receipt.
- To switch on: create a Stripe account (stripe.com), connect the shop's bank account
  inside Stripe, then set these in the site's environment variables (Vercel > Settings
  > Environment Variables) and redeploy:
  - `STRIPE_SECRET_KEY` - Stripe dashboard > Developers > API keys (use the LIVE key)
  - `STRIPE_WEBHOOK_SECRET` - Stripe dashboard > Developers > Webhooks: add endpoint
    `https://YOUR-DOMAIN/api/stripe/webhook` for event `checkout.session.completed`,
    then copy its signing secret
  - `NEXT_PUBLIC_SITE_URL` - the site's real address, e.g. https://craveperiperipizza.co.uk
- Test first with the TEST key (`sk_test_...`) and Stripe's test card 4242 4242 4242 4242.

### Shop orders dashboard
- Open `/admin`, sign in with `ADMIN_PASSWORD`. Keep it open on the shop computer/tablet.
- New orders appear automatically (every few seconds) with a sound alarm (turn **Sound on**),
  optional **Auto print**, and a **Print receipt** button per order (fits 80mm receipt printers).
- Each order shows **PAID** (green) or **NOT PAID** (red) at the top.
- Buttons move the order along: Start preparing -> Out for delivery / Ready -> Completed.
  The customer sees the same steps live on their own order page (`/order/...` link) -
  a customer can only ever see their own order; the shop sees all of them.
- Filter tabs: Open / New / Preparing / On the way / Not paid / Finished / All.

### Customers database
- Admin > **Customers** tab. Every customer who orders is saved automatically
  (name, phone, address, order count, total spent) into MongoDB.
- **Import CSV** adds the shop's existing customer list (columns: name, phone, address,
  town, postcode, email). **Export CSV** downloads the whole list.
- Offer messages: type the offer in the box and tap a customer's **WhatsApp** button to
  send it. Sending one message to everybody automatically (bulk SMS/WhatsApp) needs a
  WhatsApp Business Platform or SMS provider account (e.g. Twilio) connected - the
  customer list is ready for it.
