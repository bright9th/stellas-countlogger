import { SCROLL_STEP, ZOOM_BOTTOM_LIMIT, ZOOM_TOP_LIMIT } from "./constants";
import { getDateLabelIntervals } from "./format";
import type { DateLabelIntervalData } from "./format/type";

export class TimeRange {
  #startTimestamp = 0;
  get startTimestamp() {
    return this.#startTimestamp;
  }
  #endTimestamp = 0;
  get endTimestamp() {
    return this.#endTimestamp;
  }
  get #timestampDiff() {
    return this.#endTimestamp - this.#startTimestamp;
  }
  get centerTimestamp() {
    return (this.#startTimestamp + this.#endTimestamp) / 2;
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
    const offset = SCROLL_STEP * multiplier * this.#timestampDiff;
    this.#startTimestamp += offset;
    this.#endTimestamp -= offset;
    if (this.#timestampDiff < ZOOM_BOTTOM_LIMIT) {
      const center = this.centerTimestamp;
      this.#startTimestamp = center - ZOOM_BOTTOM_LIMIT / 2;
      this.#endTimestamp = center + ZOOM_BOTTOM_LIMIT / 2;
    } else if (this.#timestampDiff > ZOOM_TOP_LIMIT) {
      const center = this.centerTimestamp;
      this.#startTimestamp = center - ZOOM_TOP_LIMIT / 2;
      this.#endTimestamp = center + ZOOM_TOP_LIMIT / 2;
    }
    this.#timestampChanged = true;
  }

  getCurrentLabelIntervals(primary: boolean = true): DateLabelIntervalData {
    return getDateLabelIntervals(
      this.#startTimestamp,
      this.#endTimestamp,
      primary ? -1 : 0
    );
  }
}
