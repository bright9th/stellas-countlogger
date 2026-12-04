import { Container, Graphics, Rectangle, Text } from "pixi.js";
import { PANEL_PADDING, RESET_BUTTON_RIGHT_PADDING } from "../const";
import {
  RESET_BUTTON_BODY_COLOR,
  RESET_BUTTON_BORDER_COLOR,
  RESET_BUTTON_BORDER_WIDTH,
  RESET_BUTTON_FONT_SIZE,
  RESET_BUTTON_HEIGHT,
  RESET_BUTTON_RADIUS,
  RESET_BUTTON_TEXT,
  RESET_BUTTON_TEXT_COLOR,
  RESET_BUTTON_WIDTH,
} from "./const";

export class ResetButton extends Container {
  readonly #background = new Graphics();
  readonly #text = new Text({
    text: RESET_BUTTON_TEXT,
    style: {
      fontFamily: "sans-serif",
      fontSize: RESET_BUTTON_FONT_SIZE,
      fill: RESET_BUTTON_TEXT_COLOR,
    },
  });

  constructor(onReset: () => void) {
    super();
    this.eventMode = "static";
    this.cursor = "pointer";
    this.hitArea = new Rectangle(
      -RESET_BUTTON_WIDTH / 2,
      -RESET_BUTTON_HEIGHT / 2,
      RESET_BUTTON_WIDTH,
      RESET_BUTTON_HEIGHT
    );
    this.#background
      .roundRect(
        -RESET_BUTTON_WIDTH / 2,
        -RESET_BUTTON_HEIGHT / 2,
        RESET_BUTTON_WIDTH,
        RESET_BUTTON_HEIGHT,
        RESET_BUTTON_RADIUS
      )
      .fill(RESET_BUTTON_BODY_COLOR)
      .stroke({
        color: RESET_BUTTON_BORDER_COLOR,
        width: RESET_BUTTON_BORDER_WIDTH,
      });
    this.#text.anchor.set(0.5);
    this.addChild(this.#background, this.#text);
    this.on("pointertap", onReset);
  }

  updatePosition() {
    const game = globalThis.App.game!;
    const topLeft = game.topLeftPosition;
    const bottomRight = game.bottomRightPosition;
    this.position.set(
      bottomRight.x - RESET_BUTTON_RIGHT_PADDING - RESET_BUTTON_WIDTH / 2,
      topLeft.y + PANEL_PADDING / 2
    );
  }
}
