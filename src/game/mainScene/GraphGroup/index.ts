import { Container } from "pixi.js";
import { CountAxis } from "./CountAxis";
import { TimeAxis } from "./TimeAxis";
import { Plot } from "./Plot";

export class GraphGroup extends Container {
  readonly #countAxis = new CountAxis();
  readonly #timeAxis = new TimeAxis();
  readonly #plot = new Plot();

  constructor() {
    super();

    this.addChild(this.#countAxis, this.#timeAxis, this.#plot);
  }

  update() {
    this.#timeAxis.update();
  }
}
