import { CountAxis } from "./CountAxis";
import { TimeAxis } from "./TimeAxis";
import { Plot } from "./Plot";
import { CContainer } from "../../../shared/components/pixijs/Container";
import type { Ticker } from "pixi.js";
import type { GraphGroupConstructorParam } from "./type";

export class GraphGroup extends CContainer {
  readonly #countAxis: CountAxis = null!;
  readonly #timeAxis: TimeAxis = null!;
  readonly #plot: Plot = null!;
  #pointerEventsEnabled = true;
  get pointerEventsEnabled() {
    return this.#pointerEventsEnabled;
  }

  constructor(param: GraphGroupConstructorParam) {
    super();

    this.#countAxis = new CountAxis();
    this.#timeAxis = new TimeAxis({ updateGraphLabel: param.updateGraphLabel });
    this.#plot = new Plot();
    this.addChild(this.#countAxis, this.#timeAxis, this.#plot);
  }

  protected onUpdate(ticker: Ticker): void {
    this.#timeAxis.update(ticker);
    this.#countAxis.update(ticker);
  }

  setPointerEventsEnabled(enabled: boolean) {
    this.#timeAxis.setPointerEventsEnabled(enabled);
  }
}
