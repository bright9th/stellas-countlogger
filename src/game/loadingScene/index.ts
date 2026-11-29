import { Graphics, Ticker } from "pixi.js";
import { COLORS } from "../../shared/constants/colors";
import { CContainer } from "../../shared/components/pixijs/Container";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "../../shared/constants/canvas";
import { SPINNER_WIDTH } from "./constants";

export class LoadingScene extends CContainer {
  #spinner: Graphics;

  constructor() {
    super();

    this.#spinner = new Graphics()
      .rect(
        -SPINNER_WIDTH / 2,
        -SPINNER_WIDTH / 2,
        SPINNER_WIDTH,
        SPINNER_WIDTH
      )
      .fill(COLORS.foreground);

    this.addChild(this.#spinner);
  }

  protected onUpdate(ticker: Ticker): void {
    this.#spinner.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
    this.#spinner.rotation += 0.02 * ticker.deltaTime;
  }
}
