import type { IntervalUnit } from "./TimeRange/format/type";

export type TimeAxisConstructorParam = {
  updateGraphLabel: UpdateGraphLabelFunc;
};

export type UpdateGraphLabelFunc = (param: UpdateGraphLabelFuncParam) => void;
export type UpdateGraphLabelFuncParam = {
  unit: IntervalUnit;
  visibleStartTimestamp: number;
  visibleEndTimestamp: number;
} | null;
