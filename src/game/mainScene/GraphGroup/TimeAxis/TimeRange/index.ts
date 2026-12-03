import { MathUtils } from "../../../../../shared/MathUtils";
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
    this.reset();
  }

  reset() {
    // default fallback
    const now = Date.now();
    this.#startTimestamp = now - 10 * 60 * 1000;
    this.#endTimestamp = now + 10 * 60 * 1000;
  }

  move(t: number) {
    t = MathUtils.clamp(t, -1, 1);
    const offset = this.#timestampDiff * t;
    this.#startTimestamp += offset;
    this.#endTimestamp += offset;
    this.#timestampChanged = true;
  }

  zoom(multiplier: number, t: number) {
    if (multiplier === 0) return;
    t = MathUtils.clamp(t, -1, 1);
    const offset = SCROLL_STEP * multiplier * this.#timestampDiff;
    const center = this.centerTimestamp + (t * this.#timestampDiff) / 2;

    this.#startTimestamp += offset * (1 + t);
    this.#endTimestamp -= offset * (1 - t);

    if (this.#timestampDiff < ZOOM_BOTTOM_LIMIT) {
      this.#startTimestamp = center - (ZOOM_BOTTOM_LIMIT * (1 + t)) / 2;
      this.#endTimestamp = center + (ZOOM_BOTTOM_LIMIT * (1 - t)) / 2;
    } else if (this.#timestampDiff > ZOOM_TOP_LIMIT) {
      this.#startTimestamp = center - (ZOOM_TOP_LIMIT * (1 + t)) / 2;
      this.#endTimestamp = center + (ZOOM_TOP_LIMIT * (1 - t)) / 2;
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
