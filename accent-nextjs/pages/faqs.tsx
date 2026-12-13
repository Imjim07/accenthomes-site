import LegalLayout from "@/components/LegalLayout";

const FAQS = [
  {
    q: "What's included in the nightly rate?",
    a: "Every residence is fully furnished and serviced, with fibre internet, 24/7 power, and 24/7 security included.",
  },
  {
    q: "Is the caution deposit refundable?",
    a: "Yes — the caution deposit is refundable, subject to the condition of the apartment at checkout.",
  },
  {
    q: "What's your cancellation policy?",
    a: "See our Cancellation Policy page for the full breakdown by how far in advance you cancel.",
  },
];

export default function FaqsPage() {
  return (
    <LegalLayout title="Frequently Asked Questions">
      <p className="text-[13px] text-[var(--ash)] mb-6">
        This is a starting set of answers — the full FAQ is still being written.
      </p>
      <div className="space-y-6">
        {FAQS.map((f) => (
          <div key={f.q}>
            <h3 className="text-[16px] font-medium mb-1.5">{f.q}</h3>
            <p className="text-[14px] text-[var(--ash)]">{f.a}</p>
          </div>
        ))}
      </div>
    </LegalLayout>
  );
}
