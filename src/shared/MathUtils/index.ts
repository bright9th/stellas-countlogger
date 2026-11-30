export class MathUtils {
  static lerp(a: number, b: number, t: number, clamp: boolean = true): number {
    if (clamp)
      return MathUtils.clamp(a + (b - a) * t, Math.min(a, b), Math.max(a, b));
    return a + (b - a) * t;
  }

  static clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
  }

  static roundDecimal(value: number, precision: number) {
    let timeStr = String(value);
    if (timeStr.indexOf(".") === -1) timeStr += ".";
    const decimalPlaceDiff =
      precision - (timeStr.slice(timeStr.indexOf(".")).length - 1);
    if (decimalPlaceDiff > 0)
      timeStr = timeStr.concat("0".repeat(decimalPlaceDiff));
    else if (precision >= 0 && precision <= 16)
      timeStr = timeStr.slice(
        0,
        precision === 0
          ? timeStr.indexOf(".")
          : timeStr.indexOf(".") + 1 + precision
      );
    return timeStr;
  }
}
