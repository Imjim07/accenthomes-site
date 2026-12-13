import LegalLayout from "@/components/LegalLayout";

export default function CancellationPolicyPage() {
  return (
    <LegalLayout title="Cancellation Policy">
      <ol className="list-decimal pl-5 space-y-3">
        <li>Full refund if cancelled within 24 hours of booking.</li>
        <li>50% refund if cancelled between 24 hours and 5 days before stay date.</li>
        <li>No refund for cancellations within 5 days of stay date.</li>
      </ol>
    </LegalLayout>
  );
}
