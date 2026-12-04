import type { TimeAxisConstructorParam } from "./TimeAxis/type";

export type GraphGroupConstructorParam = TimeAxisConstructorParam & {
  onTimeRangeChange: (range: { start: number; end: number }) => void;
};
