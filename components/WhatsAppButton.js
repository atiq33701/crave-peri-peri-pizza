import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/app/site";

export default function WhatsAppButton() {
  return (
    <a
      href={whatsappLink()}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Contact us on WhatsApp"
      className="fixed bottom-20 right-4 md:bottom-5 md:right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#1fb857]"
    >
      <MessageCircle size={28} />
    </a>
  );
}
