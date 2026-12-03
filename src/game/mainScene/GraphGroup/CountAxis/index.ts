import { Ticker } from "pixi.js";
import { CContainer } from "../../../../shared/components/pixijs/Container";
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
  }

  protected onUpdate(ticker: Ticker) {
    this.#graphAxis.update(ticker);
  }

  move(t: number) {
    this.#graphAxis.move(t);
  }
  zoom(param: GraphAxisZoomParam) {
    this.#graphAxis.zoom(param);
  }
}
