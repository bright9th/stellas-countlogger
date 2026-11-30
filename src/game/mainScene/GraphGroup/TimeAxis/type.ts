import type { DateLabelIntervalData } from "./TimeRange/format/type";

export type TimeAxisConstructorParam = {
  updateGraphLabel: UpdateGraphLabelFunc;
};

export type UpdateGraphLabelFunc = (
  intervalData: DateLabelIntervalData
) => void;
