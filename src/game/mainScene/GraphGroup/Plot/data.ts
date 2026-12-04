import type { GetCountGraphRowsData } from "../../../../shared/components/database/parquet/queries/get_count_graph_rows/type";

export type CountGraphPoint = {
  id: number;
  timestamp: number;
  content: string;
  count: number | null;
  username: string | null;
  error: "format" | "comparison" | null;
};

export function normalizeCountGraphRows(
  rows: GetCountGraphRowsData[]
): CountGraphPoint[] {
  const points = rows
    .map((row): CountGraphPoint | null => {
      const timestamp = toFiniteNumber(row.timestamp);
      if (timestamp === null) return null;

      const content = String(row.content ?? "");
      const parsed = content.trim() ? Number(content) : Number.NaN;
      const count = Number.isFinite(parsed) ? parsed : null;
      return {
        id: toFiniteNumber(row.id) ?? 0,
        timestamp: timestamp * 1000,
        content,
        count,
        username: row.username === null ? null : String(row.username),
        error: count === null || !Number.isInteger(count) ? "format" : null,
      };
    })
    .filter((point): point is CountGraphPoint => point !== null)
    .sort(
      (left, right) => left.timestamp - right.timestamp || left.id - right.id
    );

  for (let index = 1; index < points.length - 1; index += 1) {
    const previous = points[index - 1];
    const current = points[index];
    const next = points[index + 1];
    if (
      previous.count !== null &&
      current.count !== null &&
      next.count !== null &&
      previous.error === null &&
      current.error === null &&
      next.error === null &&
      current.count - previous.count !== 1 &&
      next.count - current.count !== 1 &&
      !(previous.count < current.count && current.count < next.count)
    ) {
      current.error = "comparison";
    }
  }

  return points;
}

function toFiniteNumber(value: unknown): number | null {
  if (
    typeof value !== "number" &&
    typeof value !== "string" &&
    typeof value !== "bigint"
  )
    return null;
  const result = Number(value);
  return Number.isFinite(result) ? result : null;
}
