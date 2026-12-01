import type { IntervalUnit, IntervalLabelLevel } from "./type";

const sharedDate = new Date();
const sharedCheckDate = new Date();

function floorDate(
  dateTimestamp: number,
  unit: IntervalUnit,
  every: number,
  date: Date
): number {
  date.setTime(dateTimestamp);

  switch (unit) {
    case "second":
      date.setUTCMilliseconds(0);
      date.setUTCSeconds(Math.floor(date.getUTCSeconds() / every) * every);
      break;

    case "minute":
      date.setUTCSeconds(0, 0);
      date.setUTCMinutes(Math.floor(date.getUTCMinutes() / every) * every);
      break;

    case "hour":
      date.setUTCMinutes(0, 0, 0);
      date.setUTCHours(Math.floor(date.getUTCHours() / every) * every);
      break;

    case "day":
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCDate(Math.floor((date.getUTCDate() - 1) / every) * every + 1);
      break;

    case "month":
      date.setUTCDate(1);
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCMonth(Math.floor(date.getUTCMonth() / every) * every);
      break;

    case "year":
      date.setUTCMonth(0, 1);
      date.setUTCHours(0, 0, 0, 0);
      date.setUTCFullYear(Math.floor(date.getUTCFullYear() / every) * every);
      break;
  }

  return date.getTime();
}

function addInterval(
  dateTimestamp: number,
  unit: IntervalUnit,
  every: number,
  date: Date,
  checkDate: Date
): number {
  date.setTime(dateTimestamp);

  switch (unit) {
    case "second":
      date.setUTCSeconds(date.getUTCSeconds() + every);
      break;
    case "minute":
      date.setUTCMinutes(date.getUTCMinutes() + every);
      break;
    case "hour":
      date.setUTCHours(date.getUTCHours() + every);
      break;
    case "day": {
      const year = date.getUTCFullYear();
      const month = date.getUTCMonth();
      date.setUTCDate(date.getUTCDate() + every);
      if (month < date.getUTCMonth() || year < date.getUTCFullYear()) {
        date.setUTCDate(1);
      } else if (every > 3) {
        checkDate.setTime(date.getTime());
        checkDate.setUTCDate(checkDate.getUTCDate() + every);
        if (
          (month < checkDate.getUTCMonth() ||
            year < checkDate.getUTCFullYear()) &&
          checkDate.getUTCDate() > every / 2
        ) {
          date.setUTCDate(1);
          date.setUTCMonth(month + 1);
        }
      }
      break;
    }
    case "month":
      date.setUTCMonth(date.getUTCMonth() + every);
      break;
    case "year":
      date.setUTCFullYear(date.getUTCFullYear() + every);
      break;
  }

  return date.getTime();
}

export function forEachTimestampInterval(
  startTimestamp: number,
  endTimestamp: number,
  interval: IntervalLabelLevel,
  callback: (timestamp: number) => void
): void {
  if (
    !Number.isFinite(startTimestamp) ||
    !Number.isFinite(endTimestamp) ||
    startTimestamp > endTimestamp
  ) {
    return;
  }

  const date = sharedDate;
  const checkDate = sharedCheckDate;

  let current = floorDate(startTimestamp, interval.unit, interval.every, date);

  if (current < startTimestamp) {
    current = addInterval(
      current,
      interval.unit,
      interval.every,
      date,
      checkDate
    );
  }

  while (current <= endTimestamp) {
    callback(current);

    const next = addInterval(
      current,
      interval.unit,
      interval.every,
      date,
      checkDate
    );

    // protect against invalid or non-progressing intervals
    if (!Number.isFinite(next) || next <= current) {
      break;
    }
    current = next;
  }
}
