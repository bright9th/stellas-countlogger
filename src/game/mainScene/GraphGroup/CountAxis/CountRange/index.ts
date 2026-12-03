import { AxisRange } from "../../shared/AxisRange";
import { formatCount } from "./format";

export class CountRange extends AxisRange {
  protected reset() {
    super.reset();
    this._start = -5;
    this._end = 15;
  }

  getCurrentLabelIntervals(secondary = false) {
    const span = this.span;
    const step = this.#getNiceStep(span / 10, secondary);
    const firstValue = Math.max(0, Math.ceil(this._start / step) * step);
    const intervals: { value: number; label: string }[] = [];

    for (let value = firstValue; value <= this._end; value += step) {
      const cleanValue = Number(value.toPrecision(12));
      intervals.push({
        value: cleanValue,
        label: secondary ? "" : formatCount(cleanValue),
      });
    }
    return { intervals };
  }
  #getNiceStep(value: number, secondary: boolean) {
    const magnitude = 10 ** Math.floor(Math.log10(value));
    const normalized = value / magnitude;
    const nice =
      normalized <= 1 ? 1 : normalized <= 2 ? 2 : normalized <= 5 ? 5 : 10;
    const divide = secondary
      ? normalized <= 1
        ? 2
        : normalized <= 2
          ? 2
          : normalized <= 5
            ? 5
            : 2
      : 1;
    return (nice * magnitude) / divide;
  }
}
