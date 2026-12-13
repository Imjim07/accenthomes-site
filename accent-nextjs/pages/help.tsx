import LegalLayout from "@/components/LegalLayout";
import { WHATSAPP_NUMBER } from "@/lib/firebase";

export default function HelpPage() {
  return (
    <LegalLayout title="Help">
      <p className="text-[14px] text-[var(--ash)] mb-6">
        Need a hand with a booking, a residence, or anything else? The fastest way to reach us is WhatsApp —
        we typically reply within minutes.
      </p>
      <a
        href={`https://wa.me/${WHATSAPP_NUMBER}`}
        target="_blank"
        rel="noreferrer"
        className="glass inline-flex items-center gap-2 rounded-full text-[14px] font-medium px-5 py-3"
      >
        <i className="fa-brands fa-whatsapp" /> Chat on WhatsApp
      </a>
    </LegalLayout>
  );
}
