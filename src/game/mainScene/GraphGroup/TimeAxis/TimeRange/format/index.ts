import { INTERVAL_DENSITY_MULTIPLIER } from "./constants";
import { getLabelIntervalLevel } from "./labelInterval";
import { getFormatter } from "./formatter";
import type { DateLabelInterval } from "./type";
import { forEachTimestampInterval } from "./timestampIntervals";

// HACK due to hardcoded shared caches, every function downstream can only be called by 1 concurrent process
// and returned data will be modified if object lifecycle reference stays up until the next function call
// TLDR it's not thread-safe, nor can it be used by multiple components simultaneously
const intervalsCache: DateLabelInterval[] = [];
let intervalLevelCache = 0;

export function getDateLabelIntervals(
  startTimestamp: number,
  endTimestamp: number
): ReadonlyArray<Readonly<DateLabelInterval>> {
  const span = endTimestamp - startTimestamp;

  const interval = getLabelIntervalLevel(span / INTERVAL_DENSITY_MULTIPLIER);

  if (
    !interval ||
    !Number.isFinite(startTimestamp) ||
    !Number.isFinite(endTimestamp) ||
    startTimestamp > endTimestamp
  ) {
    intervalsCache.length = 0;
    return intervalsCache;
  }

  const formatter = getFormatter(interval.level, interval.formatOptions);

  if (intervalLevelCache !== interval.level) intervalsCache.length = 0;
  let cacheIndex = 0;

  forEachTimestampInterval(
    startTimestamp,
    endTimestamp,
    interval,
    (timestamp) => {
      // remove old elements
      while (
        cacheIndex < intervalsCache.length &&
        intervalsCache[cacheIndex].timestamp < timestamp
      ) {
        intervalsCache.splice(cacheIndex, 1);
      }
      // insert new elements
      if (
        cacheIndex >= intervalsCache.length ||
        intervalsCache[cacheIndex].timestamp !== timestamp
      ) {
        intervalsCache.splice(cacheIndex, 0, {
          timestamp,
          label: formatter.format(timestamp),
        });
      }
      cacheIndex++;
    }
  );

  intervalLevelCache = interval.level;

  return intervalsCache;
}
