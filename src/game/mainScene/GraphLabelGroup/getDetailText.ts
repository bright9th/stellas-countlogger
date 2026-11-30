import type { DateLabelIntervalData } from "../GraphGroup/TimeAxis/TimeRange/format/type";

export default function (intervalData: DateLabelIntervalData): string {
  const { intervals, unit } = intervalData;
  let text = "";

  switch (unit) {
    case "second":
    case "minute":
    case "hour":
    case "day":
    case "month":
    case "year":
      text = text.concat(intervals.at(0)!.label);
      if (intervals.length > 2)
        text = text.concat(" - " + intervals.at(-2)!.label);
  }

  return text;
}
