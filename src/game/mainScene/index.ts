import { CContainer } from "../../shared/components/pixijs/Container";
import { BackgroundPanel } from "./BackgroundPanel";
import { COLORS } from "../../shared/constants/colors";
import { GraphLabelGroup } from "./GraphLabelGroup";
import { GraphGroup } from "./GraphGroup";
import type { Ticker } from "pixi.js";
import { normalizeCountGraphRows } from "./GraphGroup/Plot/data";
import { err } from "../../shared/log";
import { ResetButton } from "./ResetButton";
import { MOBILE_BREAKPOINT, PANEL_PADDING } from "./const";
import { ExternalLink } from "../ExternalLink";
import {
  OFFICIAL_DISCORD_SERVER_URL,
  REPOSITORY_URL,
} from "../../shared/constants/link";

export class MainScene extends CContainer {
  #backgroundPanel: BackgroundPanel = null!;
  #graphLabelGroup: GraphLabelGroup = null!;
  #graphGroup: GraphGroup = null!;
  #resetButton: ResetButton = null!;
  readonly #githubLink = new ExternalLink(
    PANEL_PADDING * 0.8,
    "github-logo.png",
    REPOSITORY_URL,
    COLORS.dark
  );
  readonly #discordLink = new ExternalLink(
    PANEL_PADDING * 0.8,
    "discord-logo.jpg",
    OFFICIAL_DISCORD_SERVER_URL
  );
  #historyBounds: { start: number; end: number } | null = null;
  #historyReady = false;
  #queryTimer: ReturnType<typeof setTimeout> | null = null;
  #queryId = 0;
  #queryInFlight = false;
  #latestRange: { start: number; end: number } | null = null;

  constructor() {
    super();

    this.onUpdate = this.onUpdate.bind(this);
    globalThis.App.game!.setBackgroundColor(COLORS.foreground);

    this.#backgroundPanel = new BackgroundPanel();
    this.#graphLabelGroup = new GraphLabelGroup();
    this.#graphGroup = new GraphGroup({
      updateGraphLabel: (param) =>
        this.#graphLabelGroup.updateTimeDetailText(param),
      onTimeRangeChange: (range) => this.#onTimeRangeChange(range),
    });
    this.#resetButton = new ResetButton(() => {
      if (!this.#historyBounds) return;
      const { start, end } = this.#historyBounds;
      this.#setHistoryTimeRange(start, end);
    });

    // resize on event
    this.onResize = this.onResize.bind(this);
    this.on("added", () => {
      window.addEventListener("resize", this.onResize);
      this.onResize();
    });
    this.on("removed", () => {
      window.removeEventListener("resize", this.onResize);
    });

    // hierarchy
    this.addChild(
      this.#backgroundPanel,
      this.#graphLabelGroup,
      this.#graphGroup,
      this.#graphLabelGroup.loadingSpinnerOverlay,
      this.#resetButton,
      this.#githubLink,
      this.#discordLink
    );
    void this.#loadHistory();
  }

  protected onUpdate(ticker: Ticker): void {
    this.#graphGroup.update(ticker);
    this.#graphLabelGroup.update(ticker);
  }

  onResize() {
    this.#backgroundPanel.draw();
    const mobile = window.innerWidth <= MOBILE_BREAKPOINT;
    this.#graphLabelGroup.setMobile(mobile);
    this.#graphLabelGroup.updateLayout(true);
    this.#resetButton.updatePosition();
    const topLeft = globalThis.App.game!.topLeftPosition;
    this.#githubLink.position.set(
      topLeft.x + PANEL_PADDING / 2,
      topLeft.y + PANEL_PADDING / 2
    );
    this.#discordLink.position.set(
      topLeft.x + PANEL_PADDING / 2 + PANEL_PADDING * 0.8 + 8,
      topLeft.y + PANEL_PADDING / 2
    );
  }

  async #loadHistory(): Promise<void> {
    this.#graphLabelGroup.setCountLoading(true);
    try {
      const bounds = await globalThis.App.db!.query({
        queryType: "get_count_graph_bounds",
        params: {},
      });
      if (!bounds) {
        this.#graphLabelGroup.setCountLoading(false);
        return;
      }

      const minimum = Number(bounds.minimum_timestamp);
      const maximum = Number(bounds.maximum_timestamp);
      if (
        bounds.minimum_timestamp === null ||
        bounds.maximum_timestamp === null ||
        !Number.isFinite(minimum) ||
        !Number.isFinite(maximum)
      ) {
        this.#graphLabelGroup.setCountLoading(false);
        return;
      }

      this.#historyReady = true;
      this.#historyBounds = { start: minimum, end: maximum };
      this.#graphGroup.setHistoryBounds(minimum, maximum);
      this.#setHistoryTimeRange(minimum, maximum);
    } catch (error) {
      err(
        "[COUNT_GRAPH:BOUNDS]",
        "Could not load count history bounds:",
        error
      );
      this.#graphLabelGroup.setCountLoading(false);
    }
  }

  #setHistoryTimeRange(start: number, end: number) {
    this.#graphGroup.setInitialTimeRange(
      start,
      end > start ? end : start + 1000
    );
  }

  #onTimeRangeChange(range: { start: number; end: number }) {
    if (!this.#historyReady) return;
    this.#latestRange = range;
    this.#queryId += 1;
    this.#scheduleRangeLoad();
  }

  #scheduleRangeLoad() {
    if (this.#queryTimer !== null) return;
    this.#queryTimer = setTimeout(() => {
      this.#queryTimer = null;
      if (this.#queryInFlight || !this.#latestRange) return;
      void this.#loadRange(this.#latestRange, this.#queryId);
    }, 100);
  }

  async #loadRange(range: { start: number; end: number }, queryId: number) {
    this.#queryInFlight = true;
    this.#graphLabelGroup.setCountLoading(true);
    try {
      const rows = await globalThis.App.db!.query({
        queryType: "get_count_graph_rows",
        params: {
          start_timestamp: range.start,
          end_timestamp: range.end,
          target_count: this.#graphGroup.targetPointCount,
        },
      });
      if (queryId !== this.#queryId || !rows) return;
      this.#graphGroup.setData(normalizeCountGraphRows(rows));
    } catch (error) {
      err("[COUNT_GRAPH:DATA]", "Could not load count graph data:", error);
    } finally {
      this.#queryInFlight = false;
      if (queryId === this.#queryId) {
        this.#graphLabelGroup.setCountLoading(false);
      } else {
        this.#scheduleRangeLoad();
      }
    }
  }
}
