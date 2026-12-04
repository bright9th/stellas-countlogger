import { CountAxis } from "./CountAxis";
import { TimeAxis } from "./TimeAxis";
import { Plot } from "./Plot";
import { CContainer } from "../../../shared/components/pixijs/Container";
import type { Ticker } from "pixi.js";
import type { GraphGroupConstructorParam } from "./type";
import type { CountGraphPoint } from "./Plot/data";
import { getPanelHorizontalPadding } from "../const";
import { GRAPH_AXIS_HORIZONTAL_RANGE } from "./shared/GraphAxis/const";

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
    this.#timeAxis = new TimeAxis({
      updateGraphLabel: (update) => {
        param.updateGraphLabel(update);
        const range = this.#timeAxis.range;
        param.onTimeRangeChange(range);
      },
    });
    this.#plot = new Plot();
    this.#plot.setCallbacks({
      startDragging: (event) => this.#timeAxis.startDragging(event),
      globalDragging: (event) => this.#timeAxis.globalDragging(event),
      stopDragging: () => this.#timeAxis.stopDragging(),
      zoom: (event) => this.#timeAxis.zoom({ event }),
    });
    this.addChild(
      this.#countAxis,
      this.#timeAxis,
      this.#plot,
      this.#timeAxis.secondaryStripLayer,
      this.#countAxis.secondaryStripLayer,
      this.#timeAxis.primaryStripLayer,
      this.#countAxis.primaryStripLayer,
      this.#countAxis.labelLayer,
      this.#timeAxis.labelLayer,
      this.#plot.tooltipLayer
    );
  }

  protected onUpdate(ticker: Ticker): void {
    this.#timeAxis.update(ticker);
    const timeRange = this.#timeAxis.range;
    const countRange = this.#plot.getCountRange(timeRange);
    if (countRange) this.#countAxis.setRange(countRange.start, countRange.end);
    this.#countAxis.update(ticker);
    this.#plot.update(timeRange, this.#countAxis.range);
  }

  setData(points: CountGraphPoint[]) {
    this.#plot.setData(points);
  }

  get targetPointCount() {
    return this.#plot.targetPointCount;
  }

  setInitialTimeRange(start: number, end: number) {
    const game = globalThis.App.game!;
    const horizontalPadding = getPanelHorizontalPadding();
    const viewStart = game.topLeftPosition.x;
    const viewEnd = game.bottomRightPosition.x;
    const graphStart =
      (viewStart + viewEnd) / 2 - GRAPH_AXIS_HORIZONTAL_RANGE / 2;
    const graphEnd = graphStart + GRAPH_AXIS_HORIZONTAL_RANGE;
    const leftFraction =
      (viewStart + horizontalPadding * 2 - graphStart) /
      GRAPH_AXIS_HORIZONTAL_RANGE;
    const rightFraction =
      (graphEnd - (viewEnd - horizontalPadding * 2)) /
      GRAPH_AXIS_HORIZONTAL_RANGE;
    const dataSpan = Math.max(1000, end - start);
    const usableFraction = Math.max(0.01, 1 - leftFraction - rightFraction);
    const paddedSpan = dataSpan / usableFraction;
    this.#timeAxis.setRange(
      start - paddedSpan * leftFraction,
      end + paddedSpan * rightFraction
    );
  }

  setHistoryBounds(start: number, end: number) {
    this.#plot.setHistoryBounds(start, end);
  }

  setPointerEventsEnabled(enabled: boolean) {
    this.#pointerEventsEnabled = enabled;
    this.#timeAxis.setPointerEventsEnabled(enabled);
    this.#plot.setPointerEventsEnabled(enabled);
  }
}
