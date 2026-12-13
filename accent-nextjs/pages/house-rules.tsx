import LegalLayout from "@/components/LegalLayout";

export default function HouseRulesPage() {
  return (
    <LegalLayout title="House Rules">
      <ol className="list-decimal pl-5 space-y-3">
        <li>No smoking.</li>
        <li>No loud music — except for parties, and must not exceed 10:30 PM.</li>
        <li>No fighting.</li>
        <li>No more than the stipulated number of persons per apartment.</li>
      </ol>
    </LegalLayout>
  );
}
