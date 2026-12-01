import { log } from "../log";
import { MathUtils } from "../MathUtils";

type CPUProfilerRecord = { step: string; timeMs: number };

type CPUProfilerStats = {
  latestMs: number;
  totalMs: number;
  count: number;
  averageMs: number;
  maxMs: number;
};

export class CPUProfiler {
  #previous = 0;
  #recorded: CPUProfilerRecord[] = [];
  #totalMs = 0;
  #paused = false;
  #active = true;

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
    const totalAverageMs = [...this.#stats.values()].reduce(
      (total, stats) => total + stats.averageMs,
      0
    );
    return (
      `CPUProfiler${recordName ? `[${recordName}]` : ""}\n` +
      `TOTAL AVG: ${MathUtils.roundDecimal(totalAverageMs, 4)}ms\n` +
      `TOTAL: ${MathUtils.roundDecimal(this.#grandTotalMs, 4)}ms\n` +
      [...this.#stats.entries()]
        .map(
          ([step, stats]) =>
            `${step}: ` +
            // `LAST ${MathUtils.roundDecimal(stats.latestMs, 4)}ms | ` +
            `AVG ${MathUtils.roundDecimal(stats.averageMs, 4)}ms | ` +
            `MAX ${MathUtils.roundDecimal(stats.maxMs, 4)}ms | ` +
            `TOTAL ${MathUtils.roundDecimal(stats.totalMs, 4)}ms | ` +
            // `COUNT ${stats.count} | ` +
            `${MathUtils.roundDecimal(
              (stats.totalMs * 100) / this.#grandTotalMs,
              2
            )}%`
        )
        .join("\n")
    );
  }
  logRecordString(recordName: string): void {
    if (!this.#active) return;

    log(this.recordString(recordName));
  }

  constructor(active: boolean = true) {
    this.#active = import.meta.env.DEV ? active : false;
  }

  setActive(value: boolean) {
    if (import.meta.env.DEV) return;
    this.#active = value;
  }

  begin() {
    if (!this.#active) return;

    this.#previous = performance.now();
    this.#recorded.length = 0;
    this.#totalMs = 0;
    this.#paused = false;
  }

  pause() {
    if (!this.#active || this.#paused || this.#previous === 0) return;

    this.#paused = true;
  }

  continue() {
    if (!this.#active || !this.#paused) return;

    this.#previous = performance.now();
    this.#paused = false;
  }

  checkpoint(step: string) {
    if (!this.#active || this.#paused || this.#previous === 0) return;

    const now = performance.now();
    const diff = now - this.#previous;

    this.#recorded.push({ step, timeMs: diff });
    this.#previous = now;

    this.#totalMs += diff;
    this.#grandTotalMs += diff;

    const stats = this.#stats.get(step) ?? {
      latestMs: 0,
      totalMs: 0,
      count: 0,
      averageMs: 0,
      maxMs: 0,
    };

    stats.latestMs = diff;
    stats.totalMs += diff;
    stats.count++;
    stats.averageMs = stats.totalMs / stats.count;
    stats.maxMs = Math.max(stats.maxMs, diff);

    this.#stats.set(step, stats);
  }

  clear() {
    if (!this.#active) return;

    this.#previous = 0;
    this.#recorded.length = 0;
    this.#totalMs = 0;
    this.#grandTotalMs = 0;
    this.#stats.clear();
    this.#paused = false;
  }
}
