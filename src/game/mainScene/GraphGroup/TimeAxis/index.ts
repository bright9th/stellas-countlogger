import { Container, Graphics, Text } from "pixi.js";
import { TimeRange } from "./TimeRange";
import { PANEL_PADDING } from "../../constants";
import { MathUtils } from "../../../../shared/MathUtils";
import { TIME_AXIS_LINE_STROKE_WIDTH } from "./constants";
import { COLORS } from "../../../../shared/constants/colors";

export class TimeAxis extends Container {
  readonly #graphics = new Graphics();
  readonly #texts: Text[] = [];

  readonly timeRange = new TimeRange();

  constructor() {
    super();

    this.addChild(this.#graphics);
    this.update();
  }

  update() {
    const topLeftPosition = globalThis.App.game!.topLeftPosition;
    const bottomRightPosition = globalThis.App.game!.bottomRightPosition;
    const panelLeftX = topLeftPosition.x + PANEL_PADDING;
    const panelRightX = bottomRightPosition.x - PANEL_PADDING;
    const panelTopY = topLeftPosition.y + PANEL_PADDING;
    const panelBottomY = bottomRightPosition.y - PANEL_PADDING;

    const startTimestamp = this.timeRange.startTimestamp;
    const endTimestamp = this.timeRange.endTimestamp;
    const intervals = this.timeRange.getCurrentIntervalLabel();

    this.#graphics.clear();
    this.removeChild(...this.#texts);
    this.#texts.length = 0;

    for (const { date, label } of intervals) {
      const t =
        (date.getTime() - startTimestamp) / (endTimestamp - startTimestamp);
      const currentX = MathUtils.lerp(panelLeftX, panelRightX, t);
      this.#graphics
        .moveTo(currentX, panelTopY)
        .lineTo(currentX, panelBottomY)
        .stroke({ width: TIME_AXIS_LINE_STROKE_WIDTH, color: COLORS.accent });
      const text = new Text({
        text: label,
        style: {
          fontFamily: "sans-serif",
          fontSize: 16,
          fill: COLORS.dark,
        },
      });
      text.anchor.set(0, 1);
      text.position.set(currentX, panelBottomY);
      this.#texts.push(text);
      this.addChild(text);
    }
  }
}
