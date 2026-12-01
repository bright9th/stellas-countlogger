import type { DetailTextUpdateTextParam } from "./type";

type RangeStore = {
  unitCount: number;
  values: (string | boolean)[];
};

export default function (
  param: DetailTextUpdateTextParam,
  dateStart: Date,
  dateEnd: Date
): string | null {
  if (!param) return null;
  const { unit, visibleStartTimestamp, visibleEndTimestamp } = param;
  let text = "";
  const rangeStore: RangeStore = {
    unitCount: 0,
    values: [],
  };
  dateStart.setTime(visibleStartTimestamp);
  dateEnd.setTime(visibleEndTimestamp);

  /* eslint-disable no-fallthrough */
  switch (unit) {
    case "second":
      valueRangeDistinct(
        dateStart.getUTCSeconds(),
        dateEnd.getUTCSeconds(),
        rangeStore
      );
    case "minute":
      valueRangeDistinct(
        dateStart.getUTCMinutes(),
        dateEnd.getUTCMinutes(),
        rangeStore
      );
    case "hour":
      valueRangeDistinct(
        dateStart.getUTCHours(),
        dateEnd.getUTCHours(),
        rangeStore
      );
    case "day":
      valueRangeDistinct(
        dateStart.getUTCDate(),
        dateEnd.getUTCDate(),
        rangeStore
      );
    case "month":
      valueRangeDistinct(
        dateStart.getUTCMonth(),
        dateEnd.getUTCMonth(),
        rangeStore
      );
    case "year":
      valueRangeDistinct(
        dateStart.getUTCFullYear(),
        dateEnd.getUTCFullYear(),
        rangeStore
      );
  }
  /* eslint-enable no-fallthrough */

  const units = ["second", "minute", "hour", "day", "month", "year"] as const;

  type UnitName = (typeof units)[number];

  type UnitEntry = {
    start: number;
    end: number;
    isRange: boolean;
  };

  const startIndex = units.indexOf(unit as UnitName);
  if (startIndex === -1) return null;

  const entries = new Map<UnitName, UnitEntry>();

  units.slice(startIndex).forEach((currentUnit, index) => {
    const offset = index * 3;

    entries.set(currentUnit, {
      start: Number(rangeStore.values[offset]),
      end: Number(rangeStore.values[offset + 1]),
      isRange: Boolean(rangeStore.values[offset + 2]),
    });
  });

  const get = (key: UnitName): UnitEntry | undefined => entries.get(key);

  const isRange = (key: UnitName): boolean => get(key)?.isRange ?? false;

  const pad = (value: number): string => String(value).padStart(2, "0");

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const monthText = (value: number): string =>
    monthNames[value] ?? String(value);

  const value = (key: UnitName, side: "start" | "end"): number =>
    get(key)?.[side] ?? 0;

  const hasDateRange = isRange("day") || isRange("month") || isRange("year");

  const formatDate = (
    side: "start" | "end",
    includeDay = true,
    numeric = false
  ): string => {
    const day = value("day", side);
    const month = value("month", side);
    const year = value("year", side);

    const formattedMonth = numeric ? pad(month + 1) : monthText(month);

    if (!includeDay) {
      return `${formattedMonth} ${year}`;
    }

    return numeric
      ? `${pad(day)}/${formattedMonth}/${year}`
      : `${pad(day)} ${formattedMonth} ${year}`;
  };

  const formatDateRange = (includeDay = true, numeric = false): string => {
    const dayRange = isRange("day");
    const monthRange = isRange("month");
    const yearRange = isRange("year");

    const startDay = value("day", "start");
    const endDay = value("day", "end");
    const startMonth = value("month", "start");
    const endMonth = value("month", "end");
    const startYear = value("year", "start");

    const startDate = formatDate("start", includeDay, numeric);
    const endDate = formatDate("end", includeDay, numeric);

    if (yearRange) {
      return `${startDate} - ${endDate}`;
    }

    if (monthRange) {
      if (!includeDay) {
        return `${monthText(startMonth)} - ${monthText(endMonth)} ${startYear}`;
      }

      if (numeric) {
        return `${pad(startDay)}/${pad(startMonth + 1)} - ${pad(endDay)}/${pad(endMonth + 1)}/${startYear}`;
      }

      return `${pad(startDay)} ${monthText(startMonth)} - ${pad(endDay)} ${monthText(endMonth)} ${startYear}`;
    }

    if (dayRange && includeDay) {
      return numeric
        ? `${pad(startDay)} - ${pad(endDay)}/${pad(startMonth + 1)}/${startYear}`
        : `${pad(startDay)} - ${pad(endDay)} ${monthText(startMonth)} ${startYear}`;
    }

    return startDate;
  };

  const hasOtherRange = (excluded: UnitName): boolean =>
    units.some((key) => key !== excluded && isRange(key));

  // YEAR
  if (unit === "year") {
    const year = get("year")!;

    text = year.isRange
      ? `Year ${year.start} - ${year.end}`
      : `Year ${year.start}`;
  }

  // MONTH
  else if (unit === "month") {
    text = formatDateRange(false);
  }

  // DAY
  else if (unit === "day") {
    text = formatDateRange();
  }

  // HOUR
  else if (unit === "hour") {
    const startHour = pad(value("hour", "start"));
    const endHour = pad(value("hour", "end"));

    if (isRange("hour") && !hasDateRange) {
      text = `${startHour}h - ${endHour}h ${formatDate("start")}`;
    } else if (hasDateRange) {
      text = `${startHour}h_${formatDate("start")} - ${endHour}h_${formatDate("end")}`;
    } else {
      text = `${startHour}h_${formatDate("start")}`;
    }
  }

  // MINUTE
  else if (unit === "minute") {
    const startHour = pad(value("hour", "start"));
    const endHour = pad(value("hour", "end"));

    const startMinute = pad(value("minute", "start"));
    const endMinute = pad(value("minute", "end"));

    if (isRange("minute") && !hasOtherRange("minute")) {
      text = `${startHour}h:[${startMinute} - ${endMinute}]m ${formatDate("start", true, true)}`;
    } else {
      text = `${startHour}h:${startMinute}m_${formatDate("start", true, true)} - ${endHour}h:${endMinute}m_${formatDate("end", true, true)}`;
    }
  }

  // SECOND
  else if (unit === "second") {
    const startHour = pad(value("hour", "start"));
    const endHour = pad(value("hour", "end"));

    const startMinute = pad(value("minute", "start"));
    const endMinute = pad(value("minute", "end"));

    const startSecond = pad(value("second", "start"));
    const endSecond = pad(value("second", "end"));

    if (isRange("second") && !hasOtherRange("second")) {
      text = `${startHour}:${startMinute}:[${startSecond} - ${endSecond}]`;
    } else if (!isRange("hour")) {
      text = `${startHour}:[${startMinute}:${startSecond} - ${endMinute}:${endSecond}]`;

      if (hasDateRange) {
        text += `_${formatDate("start", true, true)} - ${formatDate("end", true, true)}`;
      }
    } else {
      text = `${startHour}:${startMinute}:${startSecond}_${formatDate("start", true, true)} - ${endHour}:${endMinute}:${endSecond}_${formatDate("end", true, true)}`;
    }
  }

  return text;
}

function valueRangeDistinct<T>(a: T, b: T, rangeStore: RangeStore) {
  const isRange = a !== b;
  rangeStore.unitCount++;
  rangeStore.values.push(String(a));
  rangeStore.values.push(String(b));
  rangeStore.values.push(isRange);
}

/*
How the formatting will work:
- Month will show in 3 letters with 1st capitalized by default unless in other defined format for example "{MM}".
- Other unit values show the original value by default unless in other defined format.
- If start at case year, show in format "Year {start} - {end}" if range, or "Year {start}"
- If start at case month, show in format "{month_start} {year_start} - {month_end} {year_end}" if year is range, otherwise "{month_start} - {month_end} {year_start}", or "{month_start} {year_start}" if both aren't range.
- If start at case day, show in format "{DD_start} {month_start} {year_start} - {DD_end} {month_end} {year_end}", otherwise "{DD_start} {month_start} - {DD_end} {month_end} {year_start}", if month also aren't range then "{DD_start} - {DD_end} {month_start} {year_start}", finally if all not range "{DD_start} {month_start} {year_start}"
- If start at case hour, show in format "{HH_start}h_{DD_start} {the rest of unit start} - {HH_end}h_{DD_end} {the rest of unit end}". The range case-by-case format is similar to case day and case month, except if the only unit with range is hour then format is in "{HH_start}h - {HH_end}h {the rest of unit start}". Hour is always a 24 hours clock time from here on out.
- If start at case minute, show in format "{HH_start}h:{MMinute_start}m_{DD_start}/{MMonth_start}/{YYYY_start} - {mirror the start but for end}", if year not range then collapse year part in start and end and append year at the end like previous formats, the same goes for month and day ("the rest of unit" append definition), where otherwise use format "{HH}h:{MMinute}m - {mirror start hour-minute for end} {the rest of unit but default}". The hour-minute group stays intact here regardless, except last case where only minute is range, then the group format is "{HH}h:[{MM_start} - {MM_end}]m".
- If start at case second, use the exact same format as case minute, except hour-minute group become hour-minute-second group as format "{HH}:{MM}:{SS}". Additionally if hour is not range, then the format is "{HH}:[{MM_start}:{SS_start} - {MM_end}:{SS_end}]", if only second is range then "{HH}:{MM}:[{SS_start} - {SS_end}]". The omission of 'h' and 'm' in case second is intentional.
*/
