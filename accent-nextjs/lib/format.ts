export function formatNaira(amount: number): string {
  return `₦${Number(amount || 0).toLocaleString()}`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}
