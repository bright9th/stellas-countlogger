import { getDateLabelIntervals, type DateLabelInterval } from "./format";

export class TimeRange {
  #startTimestamp = 0;
  #endTimestamp = 0;

  constructor() {
    // TODO test to remove
    this.#startTimestamp = Date.UTC(2025, 1, 1);
    this.#endTimestamp = Date.UTC(2026, 1, 1);
  }

  getCurrentIntervalLabel(): DateLabelInterval[] {
    return getDateLabelIntervals(
      new Date(this.#startTimestamp),
      new Date(this.#endTimestamp)
    );
  }
}
