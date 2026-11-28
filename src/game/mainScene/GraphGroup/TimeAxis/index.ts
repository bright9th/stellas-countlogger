import { Container } from "pixi.js";
import { TimeRange } from "./TimeRange";

export class TimeAxis extends Container {
  readonly timeRange = new TimeRange();
}
