import { Graphics, Text, Ticker } from "pixi.js";
import { TimeRange } from "./TimeRange";
import { PANEL_PADDING } from "../../constants";
import { MathUtils } from "../../../../shared/MathUtils";
import {
  TIME_AXIS_LABEL_FONTSIZE,
  TIME_AXIS_LABEL_PADDING,
  TIME_AXIS_LINE_COLOR,
  TIME_AXIS_LINE_STROKE_WIDTH_PRIMARY,
  TIME_AXIS_LINE_STROKE_WIDTH_SECONDARY,
  TIME_AXIS_TEXT_COLOR,
  TIME_AXIS_TEXTBOX_COLOR,
} from "./constants";
import { DESIGN_WIDTH } from "../../../../shared/constants/canvas";
import { CContainer } from "../../../../shared/components/pixijs/Container";

export class TimeAxis extends CContainer {
  readonly #graphics = new Graphics();
  readonly #mask = new Graphics();
  readonly #texts: Text[] = [];

  readonly timeRange = new TimeRange();

  constructor() {
    super();

    this.#graphics.mask = this.#mask;
    this.addChild(this.#graphics, this.#mask);
  }

  protected onUpdate(ticker: Ticker) {
    const diff = this.timeRange.endTimestamp - this.timeRange.startTimestamp;
    if (diff > 5000) {
      const offset = (diff / 5000) * ticker.deltaMS;
      this.timeRange.startTimestamp += offset;
      this.timeRange.endTimestamp -= offset;
    }

    const topLeftPosition = globalThis.App.game!.topLeftPosition;
    const bottomRightPosition = globalThis.App.game!.bottomRightPosition;
    const panelLeftX = topLeftPosition.x + PANEL_PADDING;
    const panelRightX = bottomRightPosition.x - PANEL_PADDING;
    const centreX = (panelLeftX + panelRightX) / 2;
    const panelTopY = topLeftPosition.y + PANEL_PADDING;
    const panelBottomY = bottomRightPosition.y - PANEL_PADDING;

    this.#mask
      .clear()
      .rect(
        panelLeftX,
        panelTopY,
        panelRightX - panelLeftX,
        panelBottomY - panelTopY
      )
      .fill();

    const startTimestamp = this.timeRange.startTimestamp;
    const endTimestamp = this.timeRange.endTimestamp;
    const primaryIntervals = this.timeRange.getCurrentLabelIntervals(false);
    const secondaryIntervals = this.timeRange.getCurrentLabelIntervals(true);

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
      if (currentX < panelLeftX || currentX > panelRightX) continue;
      // vertical line
      this.#graphics
        .moveTo(currentX, panelTopY)
        .lineTo(currentX, panelBottomY)
        .stroke({
          width: TIME_AXIS_LINE_STROKE_WIDTH_SECONDARY,
          color: TIME_AXIS_LINE_COLOR,
        });
    }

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
        panelBottomY - TIME_AXIS_LABEL_PADDING
      );
      if (
        currentX + text.width + TIME_AXIS_LABEL_PADDING * 2 < panelLeftX ||
        currentX > panelRightX
      )
        continue;
      text.visible = true;

      // text box
      this.#graphics
        .rect(
          currentX,
          panelBottomY - text.height - TIME_AXIS_LABEL_PADDING * 2,
          text.width + TIME_AXIS_LABEL_PADDING * 2,
          text.height + TIME_AXIS_LABEL_PADDING * 2
        )
        .fill(TIME_AXIS_TEXTBOX_COLOR);
      // vertical line
      this.#graphics
        .moveTo(currentX, panelTopY)
        .lineTo(currentX, panelBottomY)
        .stroke({
          width: TIME_AXIS_LINE_STROKE_WIDTH_PRIMARY,
          color: TIME_AXIS_LINE_COLOR,
        });
    }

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
  }
}
