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

    while (this.#texts.length < intervals.length) {
      const text = new Text({
        text: "",
        style: {
          fontFamily: "sans-serif",
          fontSize: 16,
          fill: COLORS.dark,
        },
      });
      text.anchor.set(0, 1);
      this.#texts.push(text);
      this.addChild(text);
    }

    for (let i = 0; i < intervals.length; i++) {
      const { date, label } = intervals[i];
      const t =
        (date.getTime() - startTimestamp) / (endTimestamp - startTimestamp);
      const currentX = MathUtils.lerp(panelLeftX, panelRightX, t);

      this.#graphics
        .moveTo(currentX, panelTopY)
        .lineTo(currentX, panelBottomY)
        .stroke({ width: TIME_AXIS_LINE_STROKE_WIDTH, color: COLORS.accent });

      const text = this.#texts[i];
      text.text = label;
      text.position.set(currentX, panelBottomY);
      text.visible = true;
    }

    // hide unused instances
    for (let i = intervals.length; i < this.#texts.length; i++) {
      this.#texts[i].visible = false;
    }
  }
}
