import { monthNames } from "./const";

export const zeroPad = (value: number): string =>
  String(value).padStart(2, "0");

export const monthText = (value: number): string =>
  monthNames[value] ?? String(value);
