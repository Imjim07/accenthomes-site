import Link from "next/link";
import LegalLayout from "@/components/LegalLayout";
import { WHATSAPP_NUMBER } from "@/lib/firebase";

export default function TermsPage() {
  return (
    <LegalLayout title="Terms & Conditions">
      <div className="glass rounded-[12px] p-6 mb-6">
        <p className="text-[14px] text-[var(--ash)]">
          Our full Terms & Conditions are being finalized. Our{" "}
          <Link href="/house-rules" className="font-medium" style={{ color: "var(--lilac)" }}>
            House Rules
          </Link>{" "}
          and{" "}
          <Link href="/cancellation-policy" className="font-medium" style={{ color: "var(--lilac)" }}>
            Cancellation Policy
          </Link>{" "}
          are live today and govern every booking in the meantime.
        </p>
      </div>
      <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="font-medium" style={{ color: "var(--lilac)" }}>
        Chat with us on WhatsApp →
      </a>
    </LegalLayout>
  );
}
