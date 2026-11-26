import { site } from "@/app/site";

export const metadata = { title: "Terms and Conditions" };

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-extrabold">Terms and Conditions</h1>
      <div className="mt-6 space-y-4 rounded-2xl bg-white p-6 text-sm leading-6 text-neutral-700 shadow-sm">
        <p>Welcome to {site.name}. By placing an order through this website you agree to the terms below.</p>
        <h2 className="text-base font-bold text-neutral-900">Orders</h2>
        <p>Your order is confirmed once the shop accepts it. If we cannot fulfil an order we will contact you on the phone number you gave us and arrange a refund or an alternative. Prices are shown in pounds sterling and may change without notice; the price you pay is the price shown when you order.</p>
        <h2 className="text-base font-bold text-neutral-900">Delivery and collection</h2>
        <p>Delivery times are estimates and can vary at busy times. Please make sure your address and phone number are correct. For collection, please bring your order confirmation.</p>
        <h2 className="text-base font-bold text-neutral-900">Allergies</h2>
        <p>Our food is prepared in a kitchen that handles allergens. If you have a food allergy or intolerance, please tell us before you eat — call us on {site.phoneDisplay} before ordering.</p>
        <h2 className="text-base font-bold text-neutral-900">Offers</h2>
        <p>Offers such as &quot;Get 20% OFF&quot; apply on qualifying orders over £15, cannot be combined with other offers unless stated, and may be withdrawn at any time.</p>
        <h2 className="text-base font-bold text-neutral-900">Contact</h2>
        <p>{site.name}, {site.address}. Phone: {site.phoneDisplay}.</p>
      </div>
    </div>
  );
}
