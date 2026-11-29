import { INTERVAL_DENSITY_MULTIPLIER } from "./constants";
import { generateDateIntervals } from "./dateIntervals";
import { getLabelIntervalLevel } from "./labelInterval";

export type DateLabelInterval = {
  date: Date;
  label: string;
};

export function getDateLabelIntervals(
  start: Date,
  end: Date
): DateLabelInterval[] {
  const span = end.getTime() - start.getTime();
  const interval = getLabelIntervalLevel(span / INTERVAL_DENSITY_MULTIPLIER);
  const dates = interval ? generateDateIntervals(start, end, interval) : [];

  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: "UTC",
    ...interval?.formatOptions,
  });

  return dates.map((date) => {
    return {
      date,
      label: formatter.format(date),
    };
  });
}
