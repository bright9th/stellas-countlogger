import {
  FederatedPointerEvent,
  FederatedWheelEvent,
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
import { Easing } from "../../../../shared/MathUtils/Easing";

export class TimeAxis extends CContainer {
  readonly #profiler = new CPUProfiler(false);

  readonly #mask = new Sprite(Texture.WHITE);
  readonly #pointerArea = new Sprite({ zIndex: 10 });
  readonly #strips: Sprite[] = [];
  readonly #boxes: Sprite[] = [];
  readonly #texts: Text[] = [];

  readonly timeRange = new TimeRange();
  readonly #updateGraphLabel: UpdateGraphLabelFunc = null!;

  #gameResizedFlag = false;

  constructor(param: TimeAxisConstructorParam) {
    super();
    this.#updateGraphLabel = param.updateGraphLabel;

    this.sortableChildren = true;
    this.addChild(this.#mask);

    globalThis.App.game!.container.on(
      "resize",
      () => (this.#gameResizedFlag = true)
    );

    // pointer events
    this.#pointerArea.eventMode = "static";
    this.#pointerArea.cursor = "move";
    // drag
    this.#moveAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      this.timeRange.move(current);
      return current;
    });
    this.#moveAnimator.setStartValue(0);
    this.startDragging = this.startDragging.bind(this);
    this.globalDragging = this.globalDragging.bind(this);
    this.stopDragging = this.stopDragging.bind(this);
    this.#pointerArea.on("pointerdown", this.startDragging);
    this.#pointerArea.on("globalpointermove", this.globalDragging);
    this.#pointerArea.on("pointerup", this.stopDragging);
    this.#pointerArea.on("pointerupoutside", this.stopDragging);
    this.#pointerArea.on("pointercancel", this.stopDragging);
    // scroll
    this.#scrollAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.linear(t));
      return current;
    });
    this.#scrollAnimator.setStartValue(0);
    this.zoom = this.zoom.bind(this);
    this.#pointerArea.on("wheel", this.zoom);
    this.addChild(this.#pointerArea);
  }

  #moveAnimator: NumberAnimator = new NumberAnimator();
  #moveAnimationTriggered = false;
  #dragging = false;
  #dragStartX = 0;
  #dragCurrentX = 0;
  startDragging(event: FederatedPointerEvent) {
    this.#moveAnimator.terminate();
    this.#dragging = true;
    this.#dragCurrentX = this.#dragStartX = event.x;
  }
  globalDragging(event: FederatedPointerEvent) {
    if (!this.#dragging) return;
    this.#dragCurrentX = event.globalX;
  }
  stopDragging() {
    this.#dragging = false;
    this.#moveAnimationTriggered = false;
  }

  #scrollAnimator: NumberAnimator = new NumberAnimator();
  #scrollX = 0;
  zoom(event: FederatedWheelEvent) {
    this.#scrollAnimator.terminate();
    const scroll = -event.deltaY;
    this.#scrollX = event.getLocalPosition(this).x;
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
    const centreX = (topLeftPosition.x + bottomRightPosition.x) / 2;

    this.#profiler.begin();

    this.timeRange.zoom(
      this.#scrollAnimator.currentValue! * ticker.deltaMS,
      ((this.#scrollX - centreX) * 2) / DESIGN_WIDTH
    );
    if (this.#dragging) {
      this.timeRange.move(
        (this.#dragStartX - this.#dragCurrentX) / DESIGN_WIDTH
      );
      this.#dragStartX = this.#dragCurrentX;
    } else if (
      !this.#moveAnimator.hasAnimation &&
      !this.#moveAnimationTriggered &&
      this.#dragStartX - this.#dragCurrentX !== 0
    ) {
      this.#moveAnimationTriggered = true;
      const t = (this.#dragStartX - this.#dragCurrentX) / DESIGN_WIDTH;
      this.#moveAnimator.setStartValue(t * 2);
      this.#moveAnimator.animate(0, Math.sqrt(Math.abs(t * 2) * 1000) * 100);
    }

    if (!this.timeRange.getTimestampChanged() && !this.#gameResizedFlag) {
      this.#scrollAnimator.terminate();
      return;
    }
    this.#gameResizedFlag = false;
    this.#profiler.checkpoint("pointer-events");

    this.#mask.position.set(topLeftPosition.x, topLeftPosition.y);
    this.#mask.setSize(
      bottomRightPosition.x - topLeftPosition.x,
      bottomRightPosition.y - topLeftPosition.y
    );
    this.#pointerArea.position = this.#mask.position;
    this.#pointerArea.setSize(this.#mask.getSize());
    this.#profiler.checkpoint("mask-rect");

    const startTimestamp = this.timeRange.startTimestamp;
    const endTimestamp = this.timeRange.endTimestamp;
    const centerTimestamp = this.timeRange.centerTimestamp;
    const primaryIntervalData = this.timeRange.getCurrentLabelIntervals(false);
    const { intervals: primaryIntervals } = primaryIntervalData;
    const { intervals: secondaryIntervals } =
      this.timeRange.getCurrentLabelIntervals(true);
    this.#profiler.checkpoint("get-intervals");

    this.#updateGraphLabel(
      primaryIntervalData.unit
        ? {
            unit: primaryIntervalData.unit,
            visibleStartTimestamp: Math.round(
              MathUtils.lerp(
                centerTimestamp,
                startTimestamp,
                (centreX - topLeftPosition.x) / (DESIGN_WIDTH / 2)
              )
            ),
            visibleEndTimestamp: Math.round(
              MathUtils.lerp(
                centerTimestamp,
                endTimestamp,
                (bottomRightPosition.x - centreX) / (DESIGN_WIDTH / 2)
              )
            ),
          }
        : null
    );
    this.#profiler.checkpoint("update-label");

    while (this.#strips.length < secondaryIntervals.length) {
      const strip = new Sprite(Texture.WHITE);
      strip.zIndex = 1;
      strip.anchor.set(0.5, 0);
      strip.width = TIME_AXIS_LINE_STROKE_WIDTH;
      strip.tint = TIME_AXIS_LINE_COLOR;
      strip.mask = this.#mask;
      this.#strips.push(strip);
      this.addChild(strip);
    }
    this.#profiler.checkpoint("new-strips");

    while (this.#boxes.length < primaryIntervals.length) {
      const box = new Sprite(Texture.WHITE);
      box.zIndex = 2;
      box.anchor.set(0, 1);
      box.tint = TIME_AXIS_TEXTBOX_COLOR;
      box.mask = this.#mask;
      this.#boxes.push(box);
      this.addChild(box);
    }
    this.#profiler.checkpoint("new-boxes");

    while (this.#texts.length < primaryIntervals.length) {
      const text = new Text({
        text: "",
        style: {
          fontFamily: "sans-serif",
          fontSize: TIME_AXIS_LABEL_FONTSIZE,
          fill: TIME_AXIS_TEXT_COLOR,
        },
      });
      text.zIndex = 3;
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
        const box = this.#boxes[primaryI];
        const strip =
          this.#strips[
            !secondaryInterval && primaryInterval ? primaryI : secondaryI
          ];
        primaryI--;
        text.visible = false;
        box.visible = false;
        strip.visible = false;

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
        box.visible = true;
        box.position.set(currentX, bottomRightPosition.y);
        box.setSize(
          text.width + TIME_AXIS_LABEL_PADDING * 2,
          text.height + TIME_AXIS_LABEL_PADDING * 2
        );

        // primary line
        strip.visible = true;
        strip.position.set(currentX, topLeftPosition.y);
        strip.height = bottomRightPosition.y;
        strip.alpha = 1;
      } else {
        const strip = this.#strips[secondaryI];
        strip.visible = false;

        if (currentX < topLeftPosition.x || currentX > bottomRightPosition.x)
          continue;

        // secondary line
        strip.visible = true;
        strip.position.set(currentX, topLeftPosition.y);
        strip.height = bottomRightPosition.y;
        strip.alpha = 0.5;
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
    for (
      let i = (
        secondaryIntervals.length === 0 ? primaryIntervals : secondaryIntervals
      ).length;
      i < this.#strips.length;
      i++
    )
      this.#strips[i].visible = false;
    for (let i = primaryIntervals.length; i < this.#boxes.length; i++)
      this.#boxes[i].visible = false;
    for (let i = primaryIntervals.length; i < this.#texts.length; i++)
      this.#texts[i].visible = false;

    this.#profiler.logRecordString("time-axis");
  }
}
