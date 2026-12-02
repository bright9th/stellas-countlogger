import {
  type IntervalUnit,
  INTERVAL_UNITS,
} from "../../../GraphGroup/TimeAxis/TimeRange/format/type";
import type { RangeStore } from "./type";
import { zeroPad, monthText } from "./utils";

export class UnitDateFormatter {
  #rangeStore: RangeStore = null!;
  #unitStartIndex: number = null!;
  set(rangeStore: RangeStore, unit: IntervalUnit) {
    this.#rangeStore = rangeStore;
    this.#unitStartIndex = INTERVAL_UNITS.indexOf(unit);
  }

  // each unit occupies 3 values: start, end, isRange.
  #get(key: IntervalUnit) {
    const index = INTERVAL_UNITS.indexOf(key) - this.#unitStartIndex;
    if (index < 0 || index >= this.#rangeStore.unitCount) return undefined;
    const offset = index * 3;
    return {
      start: Number(this.#rangeStore.values[offset]),
      end: Number(this.#rangeStore.values[offset + 1]),
      isRange: Boolean(this.#rangeStore.values[offset + 2]),
    };
  }

  #hasKey = (key: IntervalUnit): boolean => !!this.#get(key);
  #isRange = (key: IntervalUnit): boolean => this.#get(key)?.isRange ?? false;
  #value = (key: IntervalUnit, side: "start" | "end"): number =>
    this.#get(key)?.[side] ?? 0;
  #hasDateRange = () =>
    this.#isRange("day") || this.#isRange("month") || this.#isRange("year");
  #hasTimeKey = () =>
    this.#hasKey("hour") || this.#hasKey("minute") || this.#hasKey("second");
  #hasTimeRange = () =>
    this.#isRange("hour") || this.#isRange("minute") || this.#isRange("second");
  #hasOtherKey = (excluded: IntervalUnit): boolean =>
    INTERVAL_UNITS.some((key) => key !== excluded && this.#hasKey(key));

  #formatDate(
    side: "start" | "end",
    include: { day?: boolean; month?: boolean; year?: boolean },
    format: "alphabetic" | "alpha-numeric" | "numeric" = "alphabetic"
  ): string {
    return [
      include.day
        ? zeroPad(this.#value("day", side)) +
          (format === "alpha-numeric" ? "D" : "")
        : null,
      include.month
        ? format === "alphabetic"
          ? monthText(this.#value("month", side))
          : zeroPad(this.#value("month", side) + 1) +
            (format === "alpha-numeric" ? "M" : "")
        : null,
      include.year
        ? String(this.#value("year", side)) +
          (format === "alpha-numeric" ? "Y" : "")
        : null,
    ]
      .filter(Boolean)
      .join(format === "alphabetic" ? " " : "/");
  }

  #formatDateRange(
    format: "alphabetic" | "alpha-numeric" | "numeric" = "alphabetic"
  ): {
    startDate: string | null;
    endDate: string | null;
    unionDate: string | null;
  } {
    const isRange = (value = true) => ({
      day: this.#hasKey("day") && this.#isRange("day") === value,
      month: this.#hasKey("month") && this.#isRange("month") === value,
      year: this.#hasKey("year") && this.#isRange("year") === value,
    });

    return {
      startDate: this.#hasDateRange()
        ? this.#formatDate("start", isRange(), format)
        : null,
      endDate: this.#hasDateRange()
        ? this.#formatDate("end", isRange(), format)
        : null,
      unionDate: !this.#isRange("year")
        ? this.#formatDate("start", isRange(false), format)
        : null,
    };
  }

  #formatTime(
    side: "start" | "end",
    include: { hour?: boolean; minute?: boolean; second?: boolean },
    format: "alpha-numeric" | "numeric" = "alpha-numeric"
  ): string {
    return [
      include.hour
        ? zeroPad(this.#value("hour", side)) + (format === "numeric" ? "" : "h")
        : null,
      include.minute
        ? zeroPad(this.#value("minute", side)) +
          (format === "numeric" ? "" : "m")
        : null,
      include.second
        ? zeroPad(this.#value("second", side)) +
          (format === "numeric" ? "" : "s")
        : null,
    ]
      .filter(Boolean)
      .join(":");
  }

  #formatTimeRange(format: "alpha-numeric" | "numeric" = "alpha-numeric"): {
    startTime: string | null;
    endTime: string | null;
    unionTime: string | null;
  } {
    const isRange = (value = true) => ({
      hour: this.#hasKey("hour") && this.#isRange("hour") === value,
      minute: this.#hasKey("minute") && this.#isRange("minute") === value,
      second: this.#hasKey("second") && this.#isRange("second") === value,
    });

    return {
      startTime: this.#hasTimeRange()
        ? this.#formatTime("start", isRange(), format)
        : null,
      endTime: this.#hasTimeRange()
        ? this.#formatTime("end", isRange(), format)
        : null,
      unionTime: !this.#isRange("hour")
        ? this.#formatTime("start", isRange(false), format)
        : null,
    };
  }

  getFormatted(): string {
    // has date unit
    // handle date: no range, has range, all range
    // additional prefix if only year unit exists
    // no time unit
    if (!this.#hasTimeKey()) {
      const { startDate, endDate, unionDate } =
        this.#formatDateRange("alphabetic");
      return [
        !this.#hasOtherKey("year") ? "Year" : null,
        this.#hasDateRange()
          ? [startDate, endDate].filter(Boolean).join(" - ")
          : null,
        unionDate,
      ]
        .filter(Boolean)
        .join(" ");
    }
    // has date unit
    // handle date: has range, all range
    // has time unit
    // handle time: always all range
    if (this.#hasDateRange()) {
      const { startDate, endDate } = this.#formatDateRange(
        this.#isRange("month") ? "numeric" : "alpha-numeric"
      );
      const { unionDate } = this.#formatDateRange("alphabetic");
      const { startTime, endTime } = this.#formatTimeRange(
        this.#hasKey("minute") ? "numeric" : "alpha-numeric"
      );
      return [
        `{ ${startTime}_${startDate} - ${endTime}_${endDate} }`,
        unionDate,
      ]
        .filter(Boolean)
        .join(" ");
    }
    // has date unit
    // handle date: no range
    // has time unit
    // handle time: no range, has range, all range
    const { unionDate } = this.#formatDateRange("alphabetic");
    const { startTime, endTime, unionTime } = this.#formatTimeRange(
      this.#isRange("minute") === this.#isRange("hour") &&
        (!this.#hasKey("second") ||
          this.#isRange("second") === this.#isRange("minute"))
        ? "numeric"
        : "alpha-numeric"
    );
    return [
      "{",
      [
        unionTime,
        this.#hasTimeRange()
          ? this.#isRange("hour")
            ? [startTime, endTime].join(" - ")
            : `[${[startTime, endTime].join(" - ")}]`
          : null,
      ]
        .filter(Boolean)
        .join(":"),
      `} ${unionDate}`,
    ].join(" ");
  }
}
