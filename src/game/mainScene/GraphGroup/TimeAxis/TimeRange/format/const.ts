import type { IntervalUnit } from "./type";

export const INTERVAL_LEVELS: readonly {
  maxSpan: number;
  level: number;
  unit: IntervalUnit;
  every: number;
  formatOptions: Intl.DateTimeFormatOptions;
}[] = [
  {
    maxSpan: 6_000,
    level: 1,
    unit: "second",
    every: 1,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    },
  },
  {
    maxSpan: 30_000,
    level: 2,
    unit: "second",
    every: 5,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    },
  },
  {
    maxSpan: 60_000,
    level: 3,
    unit: "second",
    every: 10,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    },
  },
  {
    maxSpan: 3 * 60_000,
    level: 4,
    unit: "second",
    every: 30,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    },
  },
  {
    maxSpan: 6 * 60_000,
    level: 5,
    unit: "minute",
    every: 1,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
    },
  },
  {
    maxSpan: 30 * 60_000,
    level: 6,
    unit: "minute",
    every: 5,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
    },
  },
  {
    maxSpan: 60 * 60_000,
    level: 7,
    unit: "minute",
    every: 10,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
    },
  },
  {
    maxSpan: 3 * 60 * 60_000,
    level: 8,
    unit: "minute",
    every: 30,
    formatOptions: {
      hour: "2-digit",
      minute: "2-digit",
    },
  },
  {
    maxSpan: 6 * 60 * 60_000,
    level: 9,
    unit: "hour",
    every: 1,
    formatOptions: {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
    },
  },
  {
    maxSpan: 12 * 60 * 60_000,
    level: 10,
    unit: "hour",
    every: 2,
    formatOptions: {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
    },
  },
  {
    maxSpan: 24 * 60 * 60_000,
    level: 11,
    unit: "hour",
    every: 4,
    formatOptions: {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
    },
  },
  {
    maxSpan: 3 * 24 * 60 * 60_000,
    level: 12,
    unit: "hour",
    every: 12,
    formatOptions: {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
    },
  },
  {
    maxSpan: 6 * 24 * 60 * 60_000,
    level: 13,
    unit: "day",
    every: 1,
    formatOptions: {
      day: "2-digit",
      month: "short",
    },
  },
  {
    maxSpan: 30 * 24 * 60 * 60_000,
    level: 14,
    unit: "day",
    every: 5,
    formatOptions: {
      day: "2-digit",
      month: "short",
    },
  },
  {
    maxSpan: 3 * 30 * 24 * 60 * 60_000,
    level: 15,
    unit: "day",
    every: 15,
    formatOptions: {
      day: "2-digit",
      month: "short",
    },
  },
  {
    maxSpan: 6 * 30 * 24 * 60 * 60_000,
    level: 16,
    unit: "month",
    every: 1,
    formatOptions: {
      year: "numeric",
      month: "short",
    },
  },
  {
    maxSpan: 12 * 30 * 24 * 60 * 60_000,
    level: 17,
    unit: "month",
    every: 2,
    formatOptions: {
      year: "numeric",
      month: "short",
    },
  },
  {
    maxSpan: 24 * 30 * 24 * 60 * 60_000,
    level: 18,
    unit: "month",
    every: 4,
    formatOptions: {
      year: "numeric",
      month: "short",
    },
  },
  {
    maxSpan: Infinity,
    level: 19,
    unit: "year",
    every: 1,
    formatOptions: {
      year: "numeric",
    },
  },
] as const;

export const INTERVAL_DENSITY_MULTIPLIER_AT_DESIGN_WIDTH = 2.2; // calibrated
export const INTERVAL_DENSITY_MULTIPLIER =
  INTERVAL_DENSITY_MULTIPLIER_AT_DESIGN_WIDTH * 2;
