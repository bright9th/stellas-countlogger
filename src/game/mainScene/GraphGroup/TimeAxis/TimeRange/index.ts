import { getDateLabelIntervals } from "./format";
import { INTERVAL_LEVELS } from "./format/constants";
import type { DateLabelInterval } from "./format/type";

const SCROLL_STEP = 0.00001;

export class TimeRange {
  #startTimestamp = 0;
  get startTimestamp() {
    return this.#startTimestamp;
  }
  #endTimestamp = 0;
  get endTimestamp() {
    return this.#endTimestamp;
  }

  #timestampChanged = true;
  getTimestampChanged() {
    const lastTimestampChanged = this.#timestampChanged;
    this.#timestampChanged = false;
    return lastTimestampChanged;
  }

  constructor() {
    // TODO test to remove
    this.#startTimestamp = Date.UTC(2025, 0, 1);
    this.#endTimestamp = Date.UTC(2026, 0, 1);
  }

  zoom(multiplier: number) {
    if (multiplier === 0) return;
    const diff = this.#endTimestamp - this.#startTimestamp;
    if (
      (diff < 5000 && multiplier > 0) ||
      (diff > (INTERVAL_LEVELS.at(-2)?.maxSpan ?? 0) * 4 && multiplier < 0)
    )
      return;
    const offset = SCROLL_STEP * multiplier * diff;
    this.#startTimestamp += offset;
    this.#endTimestamp -= offset;
    this.#timestampChanged = true;
  }

  getCurrentLabelIntervals(
    primary: boolean = true
  ): ReadonlyArray<Readonly<DateLabelInterval>> {
    return getDateLabelIntervals(
      this.#startTimestamp,
      this.#endTimestamp,
      primary ? -1 : 0
    );
  }
}
