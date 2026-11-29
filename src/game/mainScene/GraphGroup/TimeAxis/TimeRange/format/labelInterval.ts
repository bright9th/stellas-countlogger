import { INTERVAL_LEVELS } from "./constants";
import type { IntervalLabelLevel } from "./type";

export function getLabelIntervalLevel(
  span: number,
  offset?: number
): IntervalLabelLevel | null {
  if (!Number.isFinite(span) || span < 0) {
    return null;
  }

  const found = INTERVAL_LEVELS.find(({ maxSpan }) => span < maxSpan) ?? null;
  if (offset && found)
    return (
      INTERVAL_LEVELS.find(({ level }) => found?.level + offset === level) ??
      null
    );
  return found;
}
