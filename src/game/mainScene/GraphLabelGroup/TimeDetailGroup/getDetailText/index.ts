import type { DetailTextUpdateTextParam } from "../type";
import getRangeStore from "./getRangeStore";
import type { UnitDateFormatter } from "./UnitDateFormatter";

export default function (
  param: DetailTextUpdateTextParam,
  formatter: UnitDateFormatter,
  dateStart: Date,
  dateEnd: Date
): string | null {
  if (!param) return null;
  const { unit } = param;
  const rangeStore = getRangeStore(param, dateStart, dateEnd);
  formatter.set(rangeStore, unit);
  return formatter.getFormatted();
}
