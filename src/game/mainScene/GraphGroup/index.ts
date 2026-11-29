import { CountAxis } from "./CountAxis";
import { TimeAxis } from "./TimeAxis";
import { Plot } from "./Plot";
import { CContainer } from "../../../shared/components/pixijs/Container";
import type { Ticker } from "pixi.js";

export class GraphGroup extends CContainer {
  readonly #countAxis = new CountAxis();
  readonly #timeAxis = new TimeAxis();
  readonly #plot = new Plot();

  constructor() {
    super();

    this.addChild(this.#countAxis, this.#timeAxis, this.#plot);
  }

  protected onUpdate(ticker: Ticker): void {
    this.#timeAxis.update(ticker);
  }
}
