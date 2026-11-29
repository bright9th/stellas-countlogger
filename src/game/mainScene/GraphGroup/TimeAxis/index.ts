import { Container, Graphics, Text } from "pixi.js";
import { TimeRange } from "./TimeRange";
import { PANEL_PADDING } from "../../constants";
import { MathUtils } from "../../../../shared/MathUtils";
import {
  TIME_AXIS_LABEL_FONTSIZE,
  TIME_AXIS_LABEL_PADDING,
  TIME_AXIS_LINE_STROKE_WIDTH,
} from "./constants";
import { COLORS } from "../../../../shared/constants/colors";
import { DESIGN_WIDTH } from "../../../../shared/constants/canvas";

export class TimeAxis extends Container {
  readonly #graphics = new Graphics();
  readonly #mask = new Graphics();
  readonly #texts: Text[] = [];

  readonly timeRange = new TimeRange();

  constructor() {
    super();

    this.#graphics.mask = this.#mask;
    this.addChild(this.#graphics, this.#mask);
    this.update();

    let lastNow = performance.now();
    let now;
    let frameId;

    const frame = () => {
      now = performance.now();
      const diff = this.timeRange.endTimestamp - this.timeRange.startTimestamp;
      if (diff < 1000) {
        cancelAnimationFrame(frameId!);
        return;
      }
      const offset = (diff / 10000) * (now - lastNow);
      this.timeRange.startTimestamp += offset;
      this.timeRange.endTimestamp -= offset;
      this.update();
      lastNow = now;
      frameId = requestAnimationFrame(frame);
    };
    frameId = requestAnimationFrame(frame);
  }

  update() {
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
    const intervals = this.timeRange.getCurrentIntervalLabel();

    this.#graphics.clear();
    this.removeChild(...this.#texts);
    this.#texts.length = 0;

    while (this.#texts.length < intervals.length) {
      const text = new Text({
        text: "",
        style: {
          fontFamily: "sans-serif",
          fontSize: TIME_AXIS_LABEL_FONTSIZE,
          fill: COLORS.dark,
        },
      });
      text.mask = this.#mask;
      this.#texts.push(text);
      this.addChild(text);
    }

    // let lastX: number | null = null;
    // let shortestDistancePx = Number.MAX_SAFE_INTEGER;

    for (let i = 0; i < intervals.length; i++) {
      const { date, label } = intervals[i];
      const t =
        (date.getTime() - startTimestamp) / (endTimestamp - startTimestamp);
      const currentX = MathUtils.lerp(
        centreX - DESIGN_WIDTH / 2,
        centreX + DESIGN_WIDTH / 2,
        t
      );
      // if (lastX) {
      //   shortestDistancePx = Math.min(shortestDistancePx, currentX - lastX);
      // }
      // lastX = currentX;

      const text = this.#texts[i];
      text.text = label;
      text.anchor.set(0, 1);
      text.rotation = 0;
      text.position.set(
        currentX + TIME_AXIS_LABEL_PADDING,
        panelBottomY - TIME_AXIS_LABEL_PADDING
      );
      if (currentX + text.width < panelLeftX || currentX > panelRightX)
        continue;
      text.visible = true;

      this.#graphics
        .moveTo(currentX, panelTopY)
        .lineTo(currentX, panelBottomY)
        .stroke({ width: TIME_AXIS_LINE_STROKE_WIDTH, color: COLORS.accent });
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
    for (let i = intervals.length; i < this.#texts.length; i++) {
      this.#texts[i].visible = false;
    }
  }
}
