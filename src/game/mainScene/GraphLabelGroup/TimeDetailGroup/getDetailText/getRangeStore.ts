import type { DetailTextUpdateTextParam } from "../type";
import type { RangeStore } from "./type";

export default function (
  param: DetailTextUpdateTextParam,
  dateStart: Date,
  dateEnd: Date
): RangeStore {
  const { unit, visibleStartTimestamp, visibleEndTimestamp } = param!;
  dateStart.setTime(visibleStartTimestamp);
  dateEnd.setTime(visibleEndTimestamp);
  const rangeStore: RangeStore = {
    unitCount: 0,
    values: [],
  };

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

  return rangeStore;
}

function valueRangeDistinct<T>(a: T, b: T, rangeStore: RangeStore) {
  const isRange = a !== b;
  for (let i = 2; i < rangeStore.unitCount * 3 && !rangeStore.values[i]; i += 3)
    rangeStore.values[i] = true;
  rangeStore.unitCount++;
  rangeStore.values.push(String(a));
  rangeStore.values.push(String(b));
  rangeStore.values.push(isRange);
}
