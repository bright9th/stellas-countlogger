import { Ticker } from "pixi.js";
import { MathUtils } from "../../../../shared/MathUtils";
import { CContainer } from "../../../../shared/components/pixijs/Container";
import { NumberAnimator } from "../../../../shared/NumberAnimator";
import { Easing } from "../../../../shared/MathUtils/Easing";
import { GraphAxis } from "../shared/GraphAxis";
import { CountRange } from "./CountRange";
import {
  COUNT_RANGE_MAX_ZOOM_RANGE,
  COUNT_RANGE_MIN_ZOOM_RANGE,
  COUNT_RANGE_SCROLL_STEP,
} from "./CountRange/const";
import type { GraphAxisZoomParam } from "../shared/GraphAxis/type";

export class CountAxis extends CContainer {
  readonly #countRange = new CountRange(
    COUNT_RANGE_SCROLL_STEP,
    COUNT_RANGE_MIN_ZOOM_RANGE,
    COUNT_RANGE_MAX_ZOOM_RANGE
  );
  readonly #graphAxis: GraphAxis;
  readonly #centerAnimator = new NumberAnimator();
  readonly #spanAnimator = new NumberAnimator();

  constructor() {
    super();
    const countRange = this.#countRange;
    this.#graphAxis = new GraphAxis({
      range: {
        getStartValue: () => countRange.start,
        getEndValue: () => countRange.end,
        getCenterValue: () => countRange.center,
        getRangeChanged: () => countRange.getRangeChanged(),
        move: (t) => countRange.move(t),
        zoom: (multiplier, t) => countRange.zoom(multiplier, t),
        getCurrentLabelIntervals: (secondary) =>
          countRange.getCurrentLabelIntervals(secondary),
      },
      orientation: "vertical",
      pointerEventsEnabled: false,
    });
    this.addChild(this.#graphAxis);

    this.#centerAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const span = this.#spanAnimator.currentValue!;
      this.#countRange.setRange(current - span / 2, current + span / 2);
      return current;
    });
    this.#spanAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const center = this.#centerAnimator.currentValue!;
      this.#countRange.setRange(center - current / 2, center + current / 2);
      return current;
    });
    this.#centerAnimator.setStartValue(this.#countRange.center);
    this.#spanAnimator.setStartValue(this.#countRange.span);
  }

  protected onUpdate(ticker: Ticker) {
    this.#graphAxis.update(ticker);
  }

  get range() {
    return { start: this.#countRange.start, end: this.#countRange.end };
  }
  get primaryStripLayer() {
    return this.#graphAxis.primaryStripLayer;
  }
  get secondaryStripLayer() {
    return this.#graphAxis.secondaryStripLayer;
  }
  get labelLayer() {
    return this.#graphAxis.labelLayer;
  }

  move(t: number) {
    this.#graphAxis.move(t);
  }
  zoom(param: GraphAxisZoomParam) {
    this.#graphAxis.zoom(param);
  }

  setRange(start: number, end: number, duration = 500) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end)
      throw new Error("Count range must have finite, increasing bounds.");
    const center = (start + end) / 2;
    const span = end - start;
    if (
      this.#centerAnimator.targetValue === center &&
      this.#spanAnimator.targetValue === span
    )
      return;
    if (
      !this.#centerAnimator.hasAnimation &&
      !this.#spanAnimator.hasAnimation &&
      this.#centerAnimator.currentValue === center &&
      this.#spanAnimator.currentValue === span
    )
      return;
    this.#centerAnimator.animate(center, duration);
    this.#spanAnimator.animate(span, duration);
  }
}
