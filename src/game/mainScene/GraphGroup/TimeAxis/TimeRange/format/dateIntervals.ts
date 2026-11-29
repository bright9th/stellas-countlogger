import type { IntervalUnit, IntervalLabelLevel } from "./type";

function floorDate(date: Date, unit: IntervalUnit, every: number): Date {
  const result = new Date(date);

  switch (unit) {
    case "second":
      result.setUTCMilliseconds(0);
      result.setUTCSeconds(Math.floor(result.getUTCSeconds() / every) * every);
      break;

    case "minute":
      result.setUTCSeconds(0, 0);
      result.setUTCMinutes(Math.floor(result.getUTCMinutes() / every) * every);
      break;

    case "hour":
      result.setUTCMinutes(0, 0, 0);
      result.setUTCHours(Math.floor(result.getUTCHours() / every) * every);
      break;

    case "day":
      result.setUTCHours(0, 0, 0, 0);
      result.setUTCDate(
        Math.floor((result.getUTCDate() - 1) / every) * every + 1
      );
      break;

    case "month":
      result.setUTCDate(1);
      result.setUTCHours(0, 0, 0, 0);
      result.setUTCMonth(Math.floor(result.getUTCMonth() / every) * every);
      break;

    case "year":
      result.setUTCMonth(0, 1);
      result.setUTCHours(0, 0, 0, 0);
      result.setUTCFullYear(
        Math.floor(result.getUTCFullYear() / every) * every
      );
      break;
  }

  return result;
}

function addInterval(date: Date, unit: IntervalUnit, every: number): Date {
  const result = new Date(date);

  switch (unit) {
    case "second":
      result.setUTCSeconds(result.getUTCSeconds() + every);
      break;
    case "minute":
      result.setUTCMinutes(result.getUTCMinutes() + every);
      break;
    case "hour":
      result.setUTCHours(result.getUTCHours() + every);
      break;
    case "day":
      const year = result.getUTCFullYear();
      const month = result.getUTCMonth();
      result.setUTCDate(result.getUTCDate() + every);
      if (month < result.getUTCMonth() || year < result.getUTCFullYear()) {
        result.setUTCDate(1);
      } else if (every > 3) {
        const check = new Date(result);
        check.setUTCDate(check.getUTCDate() + every);
        if (
          (month < check.getUTCMonth() || year < check.getUTCFullYear()) &&
          check.getUTCDate() > every / 2
        ) {
          result.setUTCDate(1);
          result.setUTCMonth(month + 1);
        }
      }
      break;
    case "month":
      result.setUTCMonth(result.getUTCMonth() + every);
      break;
    case "year":
      result.setUTCFullYear(result.getUTCFullYear() + every);
      break;
  }

  return result;
}

export function generateDateIntervals(
  start: Date,
  end: Date,
  interval: IntervalLabelLevel
): Date[] {
  if (
    !Number.isFinite(start.getTime()) ||
    !Number.isFinite(end.getTime()) ||
    start > end
  ) {
    return [];
  }

  const dates: Date[] = [];

  let current = floorDate(start, interval.unit, interval.every);

  if (current < start) {
    current = addInterval(current, interval.unit, interval.every);
  }

  while (current <= end) {
    dates.push(new Date(current));

    current = addInterval(current, interval.unit, interval.every);
  }

  return dates;
}
