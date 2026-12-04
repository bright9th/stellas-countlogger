export function formatCount(value: number): string {
  if (value >= 1_000_000 && value % 1_000_000 === 0)
    return `${value / 1_000_000}m`;
  if (value >= 1_000 && value % 1_000 === 0) return `${value / 1_000}k`;
  if (value >= 1_000) return value.toLocaleString("en-US");
  return Number.isInteger(value) ? String(value) : value.toFixed(1);
}
