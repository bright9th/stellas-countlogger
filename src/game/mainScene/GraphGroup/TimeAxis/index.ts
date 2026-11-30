import {
  FederatedWheelEvent,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  Texture,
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
  readonly #profiler = new CPUProfiler(false);

  readonly #hitArea = new Rectangle();
  readonly #graphics = new Graphics();
  readonly #mask = new Sprite(Texture.WHITE);
  readonly #texts: Text[] = [];

  readonly timeRange = new TimeRange();
  readonly #updateGraphLabel: UpdateGraphLabelFunc = null!;

  #scrollAnimator: NumberAnimator = new NumberAnimator();

  #gameResizedFlag = false;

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

    this.#profiler.begin();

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
    this.#profiler.checkpoint("scroll-zoom");

    const centreX = (topLeftPosition.x + bottomRightPosition.x) / 2;

    this.#mask.position.set(topLeftPosition.x, topLeftPosition.y);
    this.#mask.setSize(
      bottomRightPosition.x - topLeftPosition.x,
      bottomRightPosition.y - topLeftPosition.y
    );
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

    // NOTE primary intervals will always overlap secondary intervals
    let t;
    let currentX;
    // let lastX: number | null = null;
    // let shortestDistancePx = Number.MAX_SAFE_INTEGER;
    let primaryI = primaryIntervals.length - 1;
    for (
      let secondaryI = secondaryIntervals.length - 1;
      secondaryI >= 0 || (secondaryIntervals.length === 0 && primaryI >= 0);
      secondaryI--
    ) {
      const primaryInterval = primaryI >= 0 ? primaryIntervals[primaryI] : null;
      const secondaryInterval =
        secondaryI >= 0 ? secondaryIntervals[secondaryI] : null;
      const isPrimaryDraw =
        !secondaryInterval && primaryInterval
          ? true
          : primaryInterval?.timestamp === secondaryInterval?.timestamp;

      t =
        ((secondaryInterval ?? primaryInterval)!.timestamp - startTimestamp) /
        (endTimestamp - startTimestamp);
      currentX = MathUtils.lerp(
        centreX - DESIGN_WIDTH / 2,
        centreX + DESIGN_WIDTH / 2,
        t
      );
      // if (lastX) {
      //   shortestDistancePx = Math.min(shortestDistancePx, currentX - lastX);
      // }
      // lastX = currentX;

      if (isPrimaryDraw) {
        const { label } = primaryInterval!;

        const text = this.#texts[primaryI];
        primaryI--;
        text.visible = false;
        text.text = label;
        if (
          currentX + text.width + TIME_AXIS_LABEL_PADDING * 2 <
            topLeftPosition.x ||
          currentX > bottomRightPosition.x
        )
          continue;

        text.visible = true;
        text.anchor.set(0, 1);
        text.rotation = 0;
        text.position.set(
          currentX + TIME_AXIS_LABEL_PADDING,
          bottomRightPosition.y - TIME_AXIS_LABEL_PADDING
        );

        // text box
        this.#graphics
          .rect(
            currentX,
            bottomRightPosition.y - text.height - TIME_AXIS_LABEL_PADDING * 2,
            text.width + TIME_AXIS_LABEL_PADDING * 2,
            text.height + TIME_AXIS_LABEL_PADDING * 2
          )
          .fill(TIME_AXIS_TEXTBOX_COLOR);
        // primary line
        this.#graphics
          .moveTo(currentX, topLeftPosition.y)
          .lineTo(currentX, bottomRightPosition.y)
          .stroke({
            width: TIME_AXIS_LINE_STROKE_WIDTH,
            color: TIME_AXIS_LINE_COLOR,
          });
      } else {
        if (currentX < topLeftPosition.x || currentX > bottomRightPosition.x)
          continue;
        // secondary line
        this.#graphics
          .moveTo(currentX, topLeftPosition.y)
          .lineTo(currentX, bottomRightPosition.y)
          .stroke({
            width: TIME_AXIS_LINE_STROKE_WIDTH,
            color: TIME_AXIS_LINE_COLOR,
            alpha: 0.5,
          });
      }
    }
    this.#profiler.checkpoint("draw-graph");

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
