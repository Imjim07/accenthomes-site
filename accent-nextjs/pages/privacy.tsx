import LegalLayout from "@/components/LegalLayout";
import { WHATSAPP_NUMBER } from "@/lib/firebase";

export default function PrivacyPage() {
  return (
    <LegalLayout title="Privacy Policy">
      <div className="glass rounded-[12px] p-6 mb-6">
        <p className="text-[14px] text-[var(--ash)]">
          Our full Privacy Policy is being finalized. In the meantime, if you have a question
          about how your information is used, reach out directly and we&apos;ll answer right away.
        </p>
      </div>
      <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer" className="font-medium" style={{ color: "var(--lilac)" }}>
        Chat with us on WhatsApp →
      </a>
    </LegalLayout>
  );
}
