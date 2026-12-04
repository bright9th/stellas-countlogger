export type DateLabelIntervalData = {
  intervals: ReadonlyArray<Readonly<DateLabelInterval>>;
  unit?: IntervalUnit;
};

export type DateLabelInterval = {
  timestamp: number;
  label: string;
};

export type IntervalUnit =
  "second" | "minute" | "hour" | "day" | "month" | "year";
export const INTERVAL_UNITS = [
  "second",
  "minute",
  "hour",
  "day",
  "month",
  "year",
] as const;

export type IntervalLabelLevel = {
  level: number;
  unit: IntervalUnit;
  every: number;
  formatOptions: Intl.DateTimeFormatOptions;
};
