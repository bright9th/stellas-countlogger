import {
  Container,
  FederatedPointerEvent,
  FederatedWheelEvent,
  Sprite,
  Text,
  Texture,
  Ticker,
} from "pixi.js";
import { getPanelHorizontalPadding, PANEL_PADDING } from "../../../const";
import { MathUtils } from "../../../../../shared/MathUtils";
import { CContainer } from "../../../../../shared/components/pixijs/Container";
import { NumberAnimator } from "../../../../../shared/NumberAnimator";
import { CPUProfiler } from "../../../../../shared/CPUProfiler";
import { Easing } from "../../../../../shared/MathUtils/Easing";
import {
  GRAPH_AXIS_HORIZONTAL_RANGE,
  GRAPH_AXIS_LABEL_FONTSIZE,
  GRAPH_AXIS_LABEL_PADDING,
  GRAPH_AXIS_LINE_COLOR,
  GRAPH_AXIS_LINE_WIDTH,
  GRAPH_AXIS_TEXT_COLOR,
  GRAPH_AXIS_TEXTBOX_COLOR,
  GRAPH_AXIS_VERTICAL_RANGE,
  SCROLL_DISTANCE_TO_TIME_RATIO,
  SCROLL_MULTIPLIER_RETENTION_RATIO,
} from "./const";
import type {
  GraphAxisConstructorParam,
  GraphAxisLabelUpdate,
  GraphAxisOrientation,
  GraphAxisZoomParam,
} from "./type";
export class GraphAxis<Unit extends string = string> extends CContainer {
  readonly #profiler = new CPUProfiler(false);

  readonly #mask = new Sprite(Texture.WHITE);
  readonly #pointerArea = new Sprite({ zIndex: 10 });
  readonly #primaryStripLayer = new Container();
  readonly #secondaryStripLayer = new Container();
  readonly #labelLayer = new Container();
  readonly #primaryStrips: Sprite[] = [];
  readonly #secondaryStrips: Sprite[] = [];
  readonly #boxes: Sprite[] = [];
  readonly #texts: Text[] = [];

  readonly #range: GraphAxisConstructorParam<Unit>["range"];
  readonly #orientation: GraphAxisOrientation;
  readonly #updateGraphLabel:
    ((param: GraphAxisLabelUpdate<Unit>) => void) | undefined;

  #gameResizedFlag = false;
  #pointerEventsEnabled = false;

  get pointerEventsEnabled() {
    return this.#pointerEventsEnabled;
  }

  stopMotion() {
    this.#moveAnimator.terminate();
    this.#moveAnimator.setStartValue(0);
    this.#scrollAnimator.terminate();
    this.#scrollAnimator.setStartValue(0);
    this.#dragging = false;
    this.#moveAnimationTriggered = false;
    this.#dragStart = 0;
    this.#dragCurrent = 0;
  }

  get primaryStripLayer() {
    return this.#primaryStripLayer;
  }
  get secondaryStripLayer() {
    return this.#secondaryStripLayer;
  }
  get labelLayer() {
    return this.#labelLayer;
  }

  constructor(param: GraphAxisConstructorParam<Unit>) {
    super();
    this.#range = param.range;
    this.#orientation = param.orientation ?? "horizontal";
    this.#updateGraphLabel = param.updateGraphLabel;
    this.#labelLayer.sortableChildren = true;

    this.addChild(this.#mask);
    globalThis.App.game!.container.on(
      "resize",
      () => (this.#gameResizedFlag = true)
    );

    // pointer events
    this.#pointerArea.cursor = "move";
    // drag
    this.#moveAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      this.move(current);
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
    this.#scrollAnimator.setFunc((startValue, targetValue, t) =>
      MathUtils.lerp(startValue, targetValue, Easing.linear(t))
    );
    this.#scrollAnimator.setStartValue(0);
    this.zoom = this.zoom.bind(this);
    this.#pointerArea.on("wheel", (event) => this.zoom({ event }));
    this.addChild(this.#pointerArea);
    this.setPointerEventsEnabled(param.pointerEventsEnabled ?? true);
  }

  setPointerEventsEnabled(enabled: boolean) {
    this.#pointerEventsEnabled = enabled;
    this.#pointerArea.eventMode = enabled ? "dynamic" : "none";
    if (!enabled) this.stopDragging();
  }

  move(t: number) {
    this.#range.move(t);
  }
  #moveAnimator = new NumberAnimator();
  #moveAnimationTriggered = false;
  #dragging = false;
  #dragStart = 0;
  #dragCurrent = 0;
  startDragging(event: FederatedPointerEvent) {
    this.#moveAnimator.terminate();
    this.#dragging = true;
    this.#dragCurrent = this.#dragStart = this.#getEventPosition(event);
  }
  globalDragging(event: FederatedPointerEvent) {
    if (!this.#dragging) return;
    this.#dragCurrent =
      this.#orientation === "horizontal" ? event.globalX : event.globalY;
  }
  stopDragging() {
    this.#dragging = false;
    this.#moveAnimationTriggered = false;
  }

  #scrollAnimator = new NumberAnimator();
  #scrollPosition = 0;
  zoom(param: GraphAxisZoomParam) {
    this.#scrollAnimator.terminate();
    const scroll = -("event" in param ? param.event.deltaY : param.scroll);
    this.#scrollPosition =
      "event" in param
        ? this.#getEventPosition(param.event, true)
        : globalThis.App.game!.centerPosition[
            this.#orientation === "horizontal" ? "x" : "y"
          ];
    this.#scrollAnimator.setStartValue(
      scroll +
        this.#scrollAnimator.currentValue! * SCROLL_MULTIPLIER_RETENTION_RATIO
    );
    this.#scrollAnimator.animate(
      0,
      Math.abs(scroll) * SCROLL_DISTANCE_TO_TIME_RATIO
    );
  }

  #getEventPosition(
    event: FederatedPointerEvent | FederatedWheelEvent,
    local = false
  ) {
    if (local) {
      const position = event.getLocalPosition(this);
      return this.#orientation === "horizontal" ? position.x : position.y;
    }
    return this.#orientation === "horizontal" ? event.x : event.y;
  }

  #getAxisPosition(
    topLeft: { x: number; y: number },
    bottomRight: { x: number; y: number }
  ) {
    return this.#orientation === "horizontal"
      ? {
          start: topLeft.x,
          end: bottomRight.x,
          center: (topLeft.x + bottomRight.x) / 2,
          fullRange: GRAPH_AXIS_HORIZONTAL_RANGE,
        }
      : {
          start: topLeft.y,
          end: bottomRight.y,
          center: (topLeft.y + bottomRight.y) / 2,
          fullRange: GRAPH_AXIS_VERTICAL_RANGE,
        };
  }

  protected onUpdate(ticker: Ticker) {
    const topLeftPosition = { ...globalThis.App.game!.topLeftPosition };
    const bottomRightPosition = { ...globalThis.App.game!.bottomRightPosition };
    const horizontalPadding = getPanelHorizontalPadding();
    topLeftPosition.x += horizontalPadding;
    topLeftPosition.y += PANEL_PADDING;
    bottomRightPosition.x -= horizontalPadding;
    bottomRightPosition.y -= PANEL_PADDING;
    const axisPosition = this.#getAxisPosition(
      topLeftPosition,
      bottomRightPosition
    );

    this.#profiler.begin();

    // zoom
    this.#range.zoom(
      this.#scrollAnimator.currentValue! * ticker.deltaMS,
      ((this.#scrollPosition - axisPosition.center) * 2) /
        axisPosition.fullRange
    );
    // move
    if (this.#dragging) {
      const delta =
        (this.#dragStart - this.#dragCurrent) / axisPosition.fullRange;
      this.move(delta);
      this.#dragStart = this.#dragCurrent;
    } else if (
      !this.#moveAnimator.hasAnimation &&
      !this.#moveAnimationTriggered &&
      this.#dragStart - this.#dragCurrent !== 0
    ) {
      this.#moveAnimationTriggered = true;
      const t = (this.#dragStart - this.#dragCurrent) / axisPosition.fullRange;
      this.#moveAnimator.setStartValue(t);
      this.#moveAnimator.animate(0, Math.sqrt(Math.abs(t) * 1000) * 100);
    }

    // return early if range doesn't change or not resizing event triggered
    if (!this.#range.getRangeChanged() && !this.#gameResizedFlag) {
      this.#scrollAnimator.terminate();
      return;
    }
    this.#gameResizedFlag = false;
    this.#profiler.checkpoint("pointer-events");

    // set to visible panel area
    this.#mask.position.set(topLeftPosition.x, topLeftPosition.y);
    this.#mask.setSize(
      bottomRightPosition.x - topLeftPosition.x,
      bottomRightPosition.y - topLeftPosition.y
    );
    this.#pointerArea.position = this.#mask.position;
    this.#pointerArea.setSize(this.#mask.getSize());
    this.#profiler.checkpoint("mask-rect");

    // now get range & interval data
    const startValue = this.#range.getStartValue();
    const endValue = this.#range.getEndValue();
    const centerValue = this.#range.getCenterValue();
    const primaryIntervalData = this.#range.getCurrentLabelIntervals(false);
    const { intervals: primaryIntervals } = primaryIntervalData;
    const { intervals: secondaryIntervals } =
      this.#range.getCurrentLabelIntervals(true);
    this.#profiler.checkpoint("get-intervals");

    // updating external label info (outside graph area)
    this.#updateVisibleLabel(
      primaryIntervalData.unit,
      centerValue,
      startValue,
      endValue,
      axisPosition.start,
      axisPosition.end,
      axisPosition.center,
      axisPosition.fullRange
    );
    this.#profiler.checkpoint("update-label");

    // create new instances when needed
    while (this.#primaryStrips.length < primaryIntervals.length) {
      const strip = new Sprite(Texture.WHITE);
      strip.tint = GRAPH_AXIS_LINE_COLOR;
      strip.mask = this.#mask;
      this.#primaryStrips.push(strip);
      this.#primaryStripLayer.addChild(strip);
    }
    while (this.#secondaryStrips.length < secondaryIntervals.length) {
      const strip = new Sprite(Texture.WHITE);
      strip.tint = GRAPH_AXIS_LINE_COLOR;
      strip.mask = this.#mask;
      this.#secondaryStrips.push(strip);
      this.#secondaryStripLayer.addChild(strip);
    }
    while (this.#boxes.length < primaryIntervals.length) {
      const box = new Sprite(Texture.WHITE);
      box.zIndex = 1;
      box.anchor.set(0, 1);
      box.tint = GRAPH_AXIS_TEXTBOX_COLOR;
      box.mask = this.#mask;
      this.#boxes.push(box);
      this.#labelLayer.addChild(box);
    }
    while (this.#texts.length < primaryIntervals.length) {
      const text = new Text({
        text: "",
        style: {
          fontFamily: "sans-serif",
          fontSize: GRAPH_AXIS_LABEL_FONTSIZE,
          fill: GRAPH_AXIS_TEXT_COLOR,
        },
      });
      text.zIndex = 2;
      text.anchor.set(0, 1);
      text.mask = this.#mask;
      this.#texts.push(text);
      this.#labelLayer.addChild(text);
    }
    this.#profiler.checkpoint("new-instances");

    const getPosition = (value: number) => {
      const t = (value - startValue) / (endValue - startValue);
      return this.#orientation === "horizontal"
        ? MathUtils.lerp(
            axisPosition.center - axisPosition.fullRange / 2,
            axisPosition.center + axisPosition.fullRange / 2,
            t
          )
        : MathUtils.lerp(
            axisPosition.end - PANEL_PADDING,
            axisPosition.start + PANEL_PADDING,
            t
          );
    };

    for (let i = 0; i < primaryIntervals.length; i += 1) {
      const interval = primaryIntervals[i];
      const currentPosition = getPosition(interval.value);
      const text = this.#texts[i];
      const box = this.#boxes[i];
      const strip = this.#primaryStrips[i];
      text.visible = box.visible = strip.visible = true;
      text.text = interval.label;

      if (this.#orientation === "horizontal") {
        text.position.set(
          currentPosition + GRAPH_AXIS_LABEL_PADDING,
          bottomRightPosition.y - GRAPH_AXIS_LABEL_PADDING
        );
        box.position.set(currentPosition, bottomRightPosition.y);
        box.setSize(
          text.width + GRAPH_AXIS_LABEL_PADDING * 2,
          text.height + GRAPH_AXIS_LABEL_PADDING * 2
        );
        strip.anchor.set(0.5, 0);
        strip.width = GRAPH_AXIS_LINE_WIDTH;
        strip.alpha = 1;
        strip.position.set(currentPosition, topLeftPosition.y);
        strip.height = bottomRightPosition.y;
      } else {
        text.position.set(
          topLeftPosition.x + GRAPH_AXIS_LABEL_PADDING,
          currentPosition - GRAPH_AXIS_LABEL_PADDING
        );
        box.position.set(topLeftPosition.x, currentPosition);
        box.setSize(
          text.width + GRAPH_AXIS_LABEL_PADDING * 2,
          text.height + GRAPH_AXIS_LABEL_PADDING * 2
        );
        strip.anchor.set(0, 0.5);
        strip.height = GRAPH_AXIS_LINE_WIDTH;
        strip.alpha = 1;
        strip.position.set(topLeftPosition.x, currentPosition);
        strip.width = bottomRightPosition.x;
      }
    }

    const primaryValues = new Set(primaryIntervals.map(({ value }) => value));
    let secondaryIndex = 0;
    for (const interval of secondaryIntervals) {
      const strip = this.#secondaryStrips[secondaryIndex];
      secondaryIndex += 1;
      if (primaryValues.has(interval.value)) {
        strip.visible = false;
        continue;
      }
      const currentPosition = getPosition(interval.value);
      strip.visible = true;
      strip.alpha = 0.5;
      if (this.#orientation === "horizontal") {
        strip.anchor.set(0.5, 0);
        strip.width = GRAPH_AXIS_LINE_WIDTH;
        strip.position.set(currentPosition, topLeftPosition.y);
        strip.height = bottomRightPosition.y;
      } else {
        strip.anchor.set(0, 0.5);
        strip.height = GRAPH_AXIS_LINE_WIDTH;
        strip.position.set(topLeftPosition.x, currentPosition);
        strip.width = bottomRightPosition.x;
      }
    }
    this.#profiler.checkpoint("draw-graph");

    // hide unused instances
    for (let i = primaryIntervals.length; i < this.#primaryStrips.length; i++)
      this.#primaryStrips[i].visible = false;
    for (
      let i = secondaryIntervals.length;
      i < this.#secondaryStrips.length;
      i++
    )
      this.#secondaryStrips[i].visible = false;
    for (let i = primaryIntervals.length; i < this.#boxes.length; i++)
      this.#boxes[i].visible = false;
    for (let i = primaryIntervals.length; i < this.#texts.length; i++)
      this.#texts[i].visible = false;

    this.#profiler.logRecordString("graph-axis");
  }

  #updateVisibleLabel(
    unit: Unit | undefined,
    centerValue: number,
    startValue: number,
    endValue: number,
    axisStart: number,
    axisEnd: number,
    axisCenter: number,
    fullRange: number
  ) {
    if (!this.#updateGraphLabel) return;
    if (!unit) {
      this.#updateGraphLabel(null);
      return;
    }
    const update: GraphAxisLabelUpdate<Unit> = {
      unit,
      visibleStart: Math.round(
        MathUtils.lerp(
          centerValue,
          startValue,
          (axisCenter - axisStart) / (fullRange / 2)
        )
      ),
      visibleEnd: Math.round(
        MathUtils.lerp(
          centerValue,
          endValue,
          (axisEnd - axisCenter) / (fullRange / 2)
        )
      ),
    };
    this.#updateGraphLabel(update);
  }
}
