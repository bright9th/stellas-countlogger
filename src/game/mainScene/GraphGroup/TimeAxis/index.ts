import { Ticker } from "pixi.js";
import { CContainer } from "../../../../shared/components/pixijs/Container";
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
} from "./TimeRange/constants";

export class TimeAxis extends CContainer {
  readonly #timeRange = new TimeRange(
    TIME_RANGE_SCROLL_STEP,
    TIME_RANGE_MIN_ZOOM_RANGE,
    TIME_RANGE_MAX_ZOOM_RANGE
  );
  readonly #graphAxis: GraphAxis<IntervalUnit>;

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
  }

  protected onUpdate(ticker: Ticker) {
    this.#graphAxis.update(ticker);
  }

  setPointerEventsEnabled(enabled: boolean) {
    this.#graphAxis.setPointerEventsEnabled(enabled);
  }
  move(t: number) {
    this.#graphAxis.move(t);
  }
  zoom(param: GraphAxisZoomParam) {
    this.#graphAxis.zoom(param);
  }
}
