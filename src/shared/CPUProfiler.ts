import { log } from "./log";
import { MathUtils } from "./MathUtils";

type CPUProfilerRecord = { step: string; timeMs: number };

type CPUProfilerStats = {
  totalMs: number;
  count: number;
  averageMs: number;
};

export class CPUProfiler {
  #previous = 0;
  #recorded: CPUProfilerRecord[] = [];
  #totalMs = 0;

  // Cumulative statistics since clear()
  #stats = new Map<string, CPUProfilerStats>();
  #grandTotalMs = 0;

  get records(): ReadonlyArray<CPUProfilerRecord> {
    return this.#recorded;
  }
  get stats(): ReadonlyMap<string, CPUProfilerStats> {
    return this.#stats;
  }

  recordString(recordName: string): string {
    return (
      `CPUProfiler${recordName ? `[${recordName}]` : ""}\n` +
      `TOTAL: ${MathUtils.roundDecimal(this.#grandTotalMs, 4)}ms\n` +
      [...this.#stats.entries()]
        .map(
          ([step, stats]) =>
            `${step}: ` +
            `AVG ${MathUtils.roundDecimal(stats.averageMs, 4)}ms | ` +
            `TOTAL ${MathUtils.roundDecimal(stats.totalMs, 4)}ms | ` +
            `COUNT ${stats.count} | ` +
            `${MathUtils.roundDecimal(
              (stats.totalMs * 100) / this.#grandTotalMs,
              2
            )}%`
        )
        .join("\n")
    );
  }
  logRecordString(recordName: string): void {
    if (!import.meta.env.DEV) return;

    log(this.recordString(recordName));
  }

  begin() {
    if (!import.meta.env.DEV) return;

    this.#previous = performance.now();
    this.#recorded.length = 0;
    this.#totalMs = 0;
  }

  checkpoint(step: string) {
    if (!import.meta.env.DEV) return;

    const now = performance.now();
    const diff = now - this.#previous;

    this.#recorded.push({ step, timeMs: diff });
    this.#previous = now;

    this.#totalMs += diff;
    this.#grandTotalMs += diff;

    const stats = this.#stats.get(step) ?? {
      totalMs: 0,
      count: 0,
      averageMs: 0,
    };

    stats.totalMs += diff;
    stats.count++;
    stats.averageMs = stats.totalMs / stats.count;

    this.#stats.set(step, stats);
  }

  clear() {
    if (!import.meta.env.DEV) return;

    this.#previous = 0;
    this.#recorded.length = 0;
    this.#totalMs = 0;
    this.#grandTotalMs = 0;
    this.#stats.clear();
  }
}
