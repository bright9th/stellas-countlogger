import type { IntervalUnit, IntervalLabelLevel } from "./type";

function floorDate(date: Date, unit: IntervalUnit, every: number): Date {
  const result = new Date(date);

  switch (unit) {
    case "second":
      result.setMilliseconds(0);
      result.setSeconds(Math.floor(result.getSeconds() / every) * every);
      break;

    case "minute":
      result.setSeconds(0, 0);
      result.setMinutes(Math.floor(result.getMinutes() / every) * every);
      break;

    case "hour":
      result.setMinutes(0, 0, 0);
      result.setHours(Math.floor(result.getHours() / every) * every);
      break;

    case "day":
      result.setHours(0, 0, 0, 0);
      result.setDate(Math.floor((result.getDate() - 1) / every) * every + 1);
      break;

    case "month":
      result.setDate(1);
      result.setHours(0, 0, 0, 0);
      result.setMonth(Math.floor(result.getMonth() / every) * every);
      break;

    case "year":
      result.setMonth(0, 1);
      result.setHours(0, 0, 0, 0);
      result.setFullYear(Math.floor(result.getFullYear() / every) * every);
      break;
  }

  return result;
}

function addInterval(date: Date, unit: IntervalUnit, every: number): Date {
  const result = new Date(date);

  switch (unit) {
    case "second":
      result.setSeconds(result.getSeconds() + every);
      break;
    case "minute":
      result.setMinutes(result.getMinutes() + every);
      break;
    case "hour":
      result.setHours(result.getHours() + every);
      break;
    case "day":
      result.setDate(result.getDate() + every);
      break;
    case "month":
      result.setMonth(result.getMonth() + every);
      break;
    case "year":
      result.setFullYear(result.getFullYear() + every);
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
