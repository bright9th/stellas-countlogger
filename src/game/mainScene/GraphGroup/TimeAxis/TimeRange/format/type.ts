export type DateLabelInterval = {
  timestamp: number;
  label: string;
};

export type IntervalUnit =
  "second" | "minute" | "hour" | "day" | "month" | "year";

export type IntervalLabelLevel = {
  level: number;
  unit: IntervalUnit;
  every: number;
  formatOptions: Intl.DateTimeFormatOptions;
};
