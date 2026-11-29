import { getDateLabelIntervals } from "./format";
import type { DateLabelInterval } from "./format/type";

export class TimeRange {
  startTimestamp = 0;
  endTimestamp = 0;

  constructor() {
    // TODO test to remove
    this.startTimestamp = Date.UTC(2025, 0, 1);
    this.endTimestamp = Date.UTC(2026, 0, 1);
  }

  getCurrentLabelIntervals(
    primary: boolean = true
  ): ReadonlyArray<Readonly<DateLabelInterval>> {
    return getDateLabelIntervals(
      this.startTimestamp,
      this.endTimestamp,
      primary ? -1 : 0
    );
  }
}
