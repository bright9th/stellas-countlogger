import type { FederatedWheelEvent } from "pixi.js";

export type GraphAxisInterval = {
  value: number;
  label: string;
};

export type GraphAxisIntervalData<Unit extends string = string> = {
  intervals: ReadonlyArray<Readonly<GraphAxisInterval>>;
  unit?: Unit;
};

export type GraphAxisRange<Unit extends string = string> = {
  getStartValue: () => number;
  getEndValue: () => number;
  getCenterValue: () => number;
  getRangeChanged: () => boolean;
  move: (t: number) => void;
  zoom: (multiplier: number, t: number) => void;
  getCurrentLabelIntervals: (
    secondary?: boolean
  ) => GraphAxisIntervalData<Unit>;
};

export type GraphAxisOrientation = "horizontal" | "vertical";

export type GraphAxisLabelUpdate<Unit extends string = string> = {
  unit: Unit;
  visibleStart: number;
  visibleEnd: number;
} | null;

export type GraphAxisConstructorParam<Unit extends string = string> = {
  range: GraphAxisRange<Unit>;
  orientation?: GraphAxisOrientation;
  pointerEventsEnabled?: boolean;
  updateGraphLabel?: (param: GraphAxisLabelUpdate<Unit>) => void;
};

export type GraphAxisZoomParam =
  { event: FederatedWheelEvent } | { scroll: number };
