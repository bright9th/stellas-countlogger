const formatterCache = new Map<number, Intl.DateTimeFormat>();

export function getFormatter(
  level: number,
  options: Intl.DateTimeFormatOptions
): Intl.DateTimeFormat {
  let formatter = formatterCache.get(level);

  if (!formatter) {
    formatter = new Intl.DateTimeFormat("en-GB", {
      timeZone: "UTC",
      hourCycle: "h23",
      ...options,
    });
    formatterCache.set(level, formatter);
  }

  return formatter;
}
