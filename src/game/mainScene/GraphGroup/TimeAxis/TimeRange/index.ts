import { getDateLabelIntervals } from "./format";
import { INTERVAL_LEVELS } from "./format/constants";
import type { DateLabelIntervalData } from "./format/type";

const SCROLL_STEP = 0.00001;
const ZOOM_TOP_LIMIT = (INTERVAL_LEVELS.at(-2)?.maxSpan ?? 0) * 4;
const ZOOM_BOTTOM_LIMIT = 5000;

export class TimeRange {
  #startTimestamp = 0;
  get startTimestamp() {
    return this.#startTimestamp;
  }
  #endTimestamp = 0;
  get endTimestamp() {
    return this.#endTimestamp;
  }
  get #diff() {
    return this.#endTimestamp - this.#startTimestamp;
  }
  get #center() {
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
    const offset = SCROLL_STEP * multiplier * this.#diff;
    this.#startTimestamp += offset;
    this.#endTimestamp -= offset;
    if (this.#diff < ZOOM_BOTTOM_LIMIT) {
      const center = this.#center;
      this.#startTimestamp = center - ZOOM_BOTTOM_LIMIT / 2;
      this.#endTimestamp = center + ZOOM_BOTTOM_LIMIT / 2;
    } else if (this.#diff > ZOOM_TOP_LIMIT) {
      const center = this.#center;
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
