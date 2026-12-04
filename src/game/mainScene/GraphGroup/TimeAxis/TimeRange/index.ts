import { AxisRange } from "../../shared/AxisRange";
import { getDateLabelIntervals } from "./format";
import type { DateLabelIntervalData } from "./format/type";

export class TimeRange extends AxisRange {
  protected reset() {
    super.reset();
    const now = Date.now();
    this._start = now - 10 * 60 * 1000;
    this._end = now + 10 * 60 * 1000;
  }

  getCurrentLabelIntervals(primary: boolean = true): DateLabelIntervalData {
    return getDateLabelIntervals(this._start, this._end, primary ? -1 : 0);
  }
}
