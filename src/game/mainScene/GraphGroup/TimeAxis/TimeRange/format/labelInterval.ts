import { INTERVAL_LEVELS } from "./constants";
import type { IntervalLabelLevel } from "./type";

export function getLabelIntervalLevel(span: number): IntervalLabelLevel | null {
  if (!Number.isFinite(span) || span < 0) {
    return null;
  }

  const config = INTERVAL_LEVELS.find(({ maxSpan }) => span < maxSpan);

  if (!config) return null;

  return {
    level: config.level,
    unit: config.unit,
    every: config.every,
    formatOptions: config.formatOptions,
  };
}
