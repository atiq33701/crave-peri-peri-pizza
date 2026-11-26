import { site } from "@/app/site";

export const metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-extrabold">Privacy Policy</h1>
      <div className="mt-6 space-y-4 rounded-2xl bg-white p-6 text-sm leading-6 text-neutral-700 shadow-sm">
        <p>{site.name} respects your privacy. This page explains what we collect when you order and why.</p>
        <h2 className="text-base font-bold text-neutral-900">What we collect</h2>
        <p>When you place an order we collect your name, phone number, email address (if given) and delivery address, together with the details of your order. We never store your full card number.</p>
        <h2 className="text-base font-bold text-neutral-900">How we use it</h2>
        <p>We use your details only to prepare and deliver your order, to contact you about it, and to keep records we are required to keep. We do not sell your details to anyone.</p>
        <h2 className="text-base font-bold text-neutral-900">Your rights</h2>
        <p>You can ask us at any time what details we hold about you, or ask us to delete them, by calling {site.phoneDisplay} or visiting us at {site.address}.</p>
      </div>
    </div>
  );
}
