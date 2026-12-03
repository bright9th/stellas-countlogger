import { INTERVAL_DENSITY_MULTIPLIER } from "./constants";
import { getLabelIntervalLevel } from "./labelInterval";
import { getFormatter } from "./formatter";
import type { DateLabelInterval, DateLabelIntervalData } from "./type";
import { forEachTimestampInterval } from "./timestampIntervals";

// HACK due to hardcoded shared caches, every function downstream can only be called by 1 concurrent process
// and returned data will be modified if object lifecycle reference stays up until the next function call
// TLDR it's not thread-safe, nor can it be used by multiple components simultaneously
const intervalsCache: DateLabelInterval[] = [];
const offsetIntervalsCache: DateLabelInterval[] = [];
let intervalLevelCache = 0;
let offsetIntervalLevelCache = 0;

const currentIntervalLevelCache = {
  get: (isOffset: boolean) => {
    return isOffset ? offsetIntervalLevelCache : intervalLevelCache;
  },
  set: (value: number, isOffset: boolean) => {
    if (isOffset) offsetIntervalLevelCache = value;
    else intervalLevelCache = value;
  },
};

export function getDateLabelIntervals(
  startTimestamp: number,
  endTimestamp: number,
  intervalLevelOffset?: number
): DateLabelIntervalData {
  const currentIntervalsCache = intervalLevelOffset
    ? offsetIntervalsCache
    : intervalsCache;

  const span = endTimestamp - startTimestamp;

  const interval = getLabelIntervalLevel(
    span / INTERVAL_DENSITY_MULTIPLIER,
    intervalLevelOffset
  );

  if (
    !interval ||
    !Number.isFinite(startTimestamp) ||
    !Number.isFinite(endTimestamp) ||
    startTimestamp > endTimestamp
  ) {
    currentIntervalsCache.length = 0;
    return { intervals: currentIntervalsCache };
  }

  const formatter = getFormatter(interval.level, interval.formatOptions);

  if (currentIntervalLevelCache.get(!!intervalLevelOffset) !== interval.level)
    currentIntervalsCache.length = 0;
  let cacheIndex = 0;

  forEachTimestampInterval(
    startTimestamp,
    endTimestamp,
    interval,
    (timestamp) => {
      // remove old elements
      while (
        cacheIndex < currentIntervalsCache.length &&
        currentIntervalsCache[cacheIndex].timestamp < timestamp
      ) {
        currentIntervalsCache.splice(cacheIndex, 1);
      }
      // insert new elements
      if (
        cacheIndex >= currentIntervalsCache.length ||
        currentIntervalsCache[cacheIndex].timestamp !== timestamp
      ) {
        currentIntervalsCache.splice(cacheIndex, 0, {
          timestamp,
          label: formatter.format(timestamp),
        });
        // special case for hour unit for more clarity
        if (interval.unit === "hour")
          currentIntervalsCache[cacheIndex].label += "h";
      }
      cacheIndex++;
    }
  );
  // remove trailing elements outside the new range
  while (cacheIndex < currentIntervalsCache.length)
    currentIntervalsCache.splice(cacheIndex, 1);

  currentIntervalLevelCache.set(interval.level, !!intervalLevelOffset);

  return { intervals: currentIntervalsCache, unit: interval.unit };
}
