import {
  FederatedWheelEvent,
  Graphics,
  Rectangle,
  Text,
  Ticker,
} from "pixi.js";
import { TimeRange } from "./TimeRange";
import { PANEL_PADDING } from "../../constants";
import { MathUtils } from "../../../../shared/MathUtils";
import {
  SCROLL_DISTANCE_TO_TIME_RATIO,
  SCROLL_MULTIPLIER_RETENTION_RATIO,
  TIME_AXIS_LABEL_FONTSIZE,
  TIME_AXIS_LABEL_PADDING,
  TIME_AXIS_LINE_COLOR,
  TIME_AXIS_LINE_STROKE_WIDTH,
  TIME_AXIS_TEXT_COLOR,
  TIME_AXIS_TEXTBOX_COLOR,
} from "./constants";
import { DESIGN_WIDTH } from "../../../../shared/constants/canvas";
import { CContainer } from "../../../../shared/components/pixijs/Container";
import { NumberAnimator } from "../../../../shared/NumberAnimator";
import type { TimeAxisConstructorParam, UpdateGraphLabelFunc } from "./type";
import { CPUProfiler } from "../../../../shared/CPUProfiler";

export class TimeAxis extends CContainer {
  readonly #hitArea = new Rectangle();
  readonly #graphics = new Graphics();
  readonly #mask = new Graphics();
  readonly #texts: Text[] = [];

  readonly timeRange = new TimeRange();
  readonly #updateGraphLabel: UpdateGraphLabelFunc = null!;

  #scrollAnimator: NumberAnimator = new NumberAnimator();

  #gameResizedFlag = false;

  readonly #profiler = new CPUProfiler();

  constructor(param: TimeAxisConstructorParam) {
    super();
    this.#updateGraphLabel = param.updateGraphLabel;

    this.#graphics.mask = this.#mask;
    this.addChild(this.#graphics, this.#mask);

    this.#scrollAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, t);
      return current;
    });
    this.#scrollAnimator.setStartValue(0);

    globalThis.App.game!.container.on(
      "resize",
      () => (this.#gameResizedFlag = true)
    );

    // scroll event
    this.hitArea = this.#hitArea;
    this.eventMode = "static";
    this.onWheel = this.onWheel.bind(this);
    this.on("wheel", this.onWheel);
  }

  onWheel(event: FederatedWheelEvent) {
    this.#scrollAnimator.terminate();
    const scroll = -event.deltaY;
    this.#scrollAnimator.setStartValue(
      scroll +
        this.#scrollAnimator.currentValue! * SCROLL_MULTIPLIER_RETENTION_RATIO
    );
    this.#scrollAnimator.animate(
      0,
      Math.abs(scroll) * SCROLL_DISTANCE_TO_TIME_RATIO
    );
  }

  protected onUpdate(ticker: Ticker) {
    const topLeftPosition = globalThis.App.game!.topLeftPosition;
    const bottomRightPosition = globalThis.App.game!.bottomRightPosition;
    topLeftPosition.x += PANEL_PADDING;
    topLeftPosition.y += PANEL_PADDING;
    bottomRightPosition.x -= PANEL_PADDING;
    bottomRightPosition.y -= PANEL_PADDING;

    this.#hitArea.set(
      topLeftPosition.x,
      topLeftPosition.y,
      bottomRightPosition.x - topLeftPosition.x,
      bottomRightPosition.y - topLeftPosition.y
    );

    this.timeRange.zoom(this.#scrollAnimator.currentValue! * ticker.deltaMS);

    if (!this.timeRange.getTimestampChanged() && !this.#gameResizedFlag) {
      this.#scrollAnimator.terminate();
      return;
    }
    this.#gameResizedFlag = false;
    this.#profiler.begin();

    const centreX = (topLeftPosition.x + bottomRightPosition.x) / 2;

    this.#mask
      .clear()
      .rect(
        topLeftPosition.x,
        topLeftPosition.y,
        bottomRightPosition.x - topLeftPosition.x,
        bottomRightPosition.y - topLeftPosition.y
      )
      .fill();
    this.#profiler.checkpoint("mask-rect");

    const startTimestamp = this.timeRange.startTimestamp;
    const endTimestamp = this.timeRange.endTimestamp;
    const primaryIntervalData = this.timeRange.getCurrentLabelIntervals(false);
    const { intervals: primaryIntervals } = primaryIntervalData;
    const { intervals: secondaryIntervals } =
      this.timeRange.getCurrentLabelIntervals(true);
    this.#profiler.checkpoint("get-intervals");

    this.#updateGraphLabel(primaryIntervalData);
    this.#profiler.checkpoint("update-label");

    this.#graphics.clear();

    let t;
    let currentX;

    for (let i = 0; i < secondaryIntervals.length; i++) {
      const { timestamp } = secondaryIntervals[i];
      t = (timestamp - startTimestamp) / (endTimestamp - startTimestamp);
      currentX = MathUtils.lerp(
        centreX - DESIGN_WIDTH / 2,
        centreX + DESIGN_WIDTH / 2,
        t
      );
      if (currentX < topLeftPosition.x || currentX > bottomRightPosition.x)
        continue;
      // vertical line
      this.#graphics
        .moveTo(currentX, topLeftPosition.y)
        .lineTo(currentX, bottomRightPosition.y)
        .stroke({
          width: TIME_AXIS_LINE_STROKE_WIDTH,
          color: TIME_AXIS_LINE_COLOR,
          alpha: 0.5,
        });
    }
    this.#profiler.checkpoint("draw-2nd");

    while (this.#texts.length < primaryIntervals.length) {
      const text = new Text({
        text: "",
        style: {
          fontFamily: "sans-serif",
          fontSize: TIME_AXIS_LABEL_FONTSIZE,
          fill: TIME_AXIS_TEXT_COLOR,
        },
      });
      text.mask = this.#mask;
      this.#texts.push(text);
      this.addChild(text);
    }
    this.#profiler.checkpoint("new-texts");

    // let lastX: number | null = null;
    // let shortestDistancePx = Number.MAX_SAFE_INTEGER;

    for (let i = 0; i < primaryIntervals.length; i++) {
      const { timestamp, label } = primaryIntervals[i];
      t = (timestamp - startTimestamp) / (endTimestamp - startTimestamp);
      currentX = MathUtils.lerp(
        centreX - DESIGN_WIDTH / 2,
        centreX + DESIGN_WIDTH / 2,
        t
      );
      // if (lastX) {
      //   shortestDistancePx = Math.min(shortestDistancePx, currentX - lastX);
      // }
      // lastX = currentX;

      const text = this.#texts[i];
      text.visible = false;
      text.text = label;
      text.anchor.set(0, 1);
      text.rotation = 0;
      text.position.set(
        currentX + TIME_AXIS_LABEL_PADDING,
        bottomRightPosition.y - TIME_AXIS_LABEL_PADDING
      );
      if (
        currentX + text.width + TIME_AXIS_LABEL_PADDING * 2 <
          topLeftPosition.x ||
        currentX > bottomRightPosition.x
      )
        continue;
      text.visible = true;

      // text box
      this.#graphics
        .rect(
          currentX,
          bottomRightPosition.y - text.height - TIME_AXIS_LABEL_PADDING * 2,
          text.width + TIME_AXIS_LABEL_PADDING * 2,
          text.height + TIME_AXIS_LABEL_PADDING * 2
        )
        .fill(TIME_AXIS_TEXTBOX_COLOR);
      // vertical line
      this.#graphics
        .moveTo(currentX, topLeftPosition.y)
        .lineTo(currentX, bottomRightPosition.y)
        .stroke({
          width: TIME_AXIS_LINE_STROKE_WIDTH,
          color: TIME_AXIS_LINE_COLOR,
        });
    }
    this.#profiler.checkpoint("draw-1st");

    // show label vertically if tight interval distances
    // if (shortestDistancePx < this.#texts[0].width) {
    //   for (let i = 0; i < intervals.length; i++) {
    //     const text = this.#texts[i];
    //     text.anchor.set(0, 0);
    //     text.rotation = -Math.PI / 2;
    //   }
    // }

    // hide unused instances
    for (let i = primaryIntervals.length; i < this.#texts.length; i++) {
      this.#texts[i].visible = false;
    }

    this.#profiler.logRecordString("time-axis");
  }
}
