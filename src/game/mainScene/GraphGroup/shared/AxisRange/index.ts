import { MathUtils } from "../../../../../shared/MathUtils";

export abstract class AxisRange {
  protected _start = 0;
  get start() {
    return this._start;
  }
  protected _end = 0;
  get end() {
    return this._end;
  }
  get center() {
    return (this._start + this._end) / 2;
  }
  get span() {
    return this._end - this._start;
  }

  #rangeChanged = true;
  getRangeChanged() {
    const rangeChanged = this.#rangeChanged;
    this.#rangeChanged = false;
    return rangeChanged;
  }

  #scrollStep: number = null!;
  #minZoomRange: number = null!;
  #maxZoomRange: number = null!;

  constructor(scrollStep: number, minZoomRange: number, maxZoomRange: number) {
    this.#scrollStep = scrollStep;
    this.#minZoomRange = minZoomRange;
    this.#maxZoomRange = maxZoomRange;
    this.reset();
  }

  protected reset() {
    this.#rangeChanged = true;
  }

  move(t: number) {
    t = MathUtils.clamp(t, -1, 1);
    const offset = this.span * t;
    this._start += offset;
    this._end += offset;
    this.#rangeChanged = true;
  }

  setRange(start: number, end: number) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end)
      throw new Error("Axis range must have finite, increasing bounds.");
    this._start = start;
    this._end = end;
    this.#rangeChanged = true;
  }

  zoom(multiplier: number, t: number) {
    if (multiplier === 0) return;
    t = MathUtils.clamp(t, -1, 1);
    const offset = this.#scrollStep * multiplier * this.span;
    const center = this.center + (t * this.span) / 2;

    this._start += offset * (1 + t);
    this._end -= offset * (1 - t);

    if (this.span < this.#minZoomRange) {
      this._start = center - (this.#minZoomRange * (1 + t)) / 2;
      this._end = center + (this.#minZoomRange * (1 - t)) / 2;
    } else if (this.span > this.#maxZoomRange) {
      this._start = center - (this.#maxZoomRange * (1 + t)) / 2;
      this._end = center + (this.#maxZoomRange * (1 - t)) / 2;
    }
    this.#rangeChanged = true;
  }
}
