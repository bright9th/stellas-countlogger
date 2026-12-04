import { Ticker } from "pixi.js";
import { MathUtils } from "../../../../shared/MathUtils";
import { CContainer } from "../../../../shared/components/pixijs/Container";
import { NumberAnimator } from "../../../../shared/NumberAnimator";
import { Easing } from "../../../../shared/MathUtils/Easing";
import { GraphAxis } from "../shared/GraphAxis";
import { TimeRange } from "./TimeRange";
import type { IntervalUnit } from "./TimeRange/format/type";
import type {
  GraphAxisIntervalData,
  GraphAxisZoomParam,
} from "../shared/GraphAxis/type";
import type { TimeAxisConstructorParam } from "./type";
import {
  TIME_RANGE_MAX_ZOOM_RANGE,
  TIME_RANGE_MIN_ZOOM_RANGE,
  TIME_RANGE_SCROLL_STEP,
} from "./TimeRange/const";

export class TimeAxis extends CContainer {
  readonly #timeRange = new TimeRange(
    TIME_RANGE_SCROLL_STEP,
    TIME_RANGE_MIN_ZOOM_RANGE,
    TIME_RANGE_MAX_ZOOM_RANGE
  );
  readonly #graphAxis: GraphAxis<IntervalUnit>;
  readonly #centerAnimator = new NumberAnimator();
  readonly #spanAnimator = new NumberAnimator();

  constructor(param: TimeAxisConstructorParam) {
    super();
    const timeRange = this.#timeRange;
    this.#graphAxis = new GraphAxis<IntervalUnit>({
      range: {
        getStartValue: () => timeRange.start,
        getEndValue: () => timeRange.end,
        getCenterValue: () => timeRange.center,
        getRangeChanged: () => timeRange.getRangeChanged(),
        move: (t) => timeRange.move(t),
        zoom: (multiplier, t) => timeRange.zoom(multiplier, t),
        getCurrentLabelIntervals: (secondary) => {
          const intervalData = timeRange.getCurrentLabelIntervals(secondary);
          const intervals: GraphAxisIntervalData<IntervalUnit>["intervals"] =
            intervalData.intervals.map(({ timestamp, label }) => ({
              value: timestamp,
              label,
            }));
          return { intervals, unit: intervalData.unit };
        },
      },
      updateGraphLabel: (update) => {
        param.updateGraphLabel(
          update
            ? {
                unit: update.unit,
                visibleStartTimestamp: update.visibleStart,
                visibleEndTimestamp: update.visibleEnd,
              }
            : null
        );
      },
    });
    this.addChild(this.#graphAxis);

    this.#centerAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const span = this.#spanAnimator.currentValue!;
      timeRange.setRange(current - span / 2, current + span / 2);
      return current;
    });
    this.#spanAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const center = this.#centerAnimator.currentValue!;
      timeRange.setRange(center - current / 2, center + current / 2);
      return current;
    });
    this.#centerAnimator.setStartValue(timeRange.center);
    this.#spanAnimator.setStartValue(timeRange.span);
  }

  protected onUpdate(ticker: Ticker) {
    this.#graphAxis.update(ticker);
  }

  setPointerEventsEnabled(enabled: boolean) {
    this.#graphAxis.setPointerEventsEnabled(enabled);
  }
  move(t: number) {
    this.#stopRangeAnimation();
    this.#graphAxis.move(t);
  }
  zoom(param: GraphAxisZoomParam) {
    this.#stopRangeAnimation();
    this.#graphAxis.zoom(param);
  }

  get range() {
    return { start: this.#timeRange.start, end: this.#timeRange.end };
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

  setRange(start: number, end: number, duration = 800) {
    if (!Number.isFinite(start) || !Number.isFinite(end) || start >= end)
      throw new Error("Time range must have finite, increasing bounds.");
    this.#stopRangeAnimation();
    this.#graphAxis.stopMotion();
    this.#centerAnimator.animate((start + end) / 2, duration);
    this.#spanAnimator.animate(end - start, duration);
  }

  startDragging(event: Parameters<GraphAxis["startDragging"]>[0]) {
    this.#stopRangeAnimation();
    this.#graphAxis.startDragging(event);
  }
  globalDragging(event: Parameters<GraphAxis["globalDragging"]>[0]) {
    this.#graphAxis.globalDragging(event);
  }
  stopDragging() {
    this.#graphAxis.stopDragging();
  }

  #stopRangeAnimation() {
    this.#centerAnimator.terminate();
    this.#spanAnimator.terminate();
  }
}
