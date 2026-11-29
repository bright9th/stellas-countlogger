import { INTERVAL_LEVELS } from "./constants";
import type { IntervalLabelLevel } from "./type";

export function getLabelIntervalLevel(span: number): IntervalLabelLevel | null {
  if (!Number.isFinite(span) || span < 0) {
    return null;
  }

  return INTERVAL_LEVELS.find(({ maxSpan }) => span < maxSpan) ?? null;
}
