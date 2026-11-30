import testGetMessages from "./testGetMessages";
import { CountGraph } from "./countGraph";
import { CContainer } from "../../shared/components/pixijs/Container";
import { BackgroundPanel } from "./BackgroundPanel";
import { COLORS } from "../../shared/constants/colors";
import { GraphLabelGroup } from "./GraphLabelGroup";
import { GraphGroup } from "./GraphGroup";
import type { Ticker } from "pixi.js";
import getDetailText from "./GraphLabelGroup/getDetailText";

export class MainScene extends CContainer {
  #backgroundPanel: BackgroundPanel = null!;
  #graphLabelGroup: GraphLabelGroup = null!;
  #graphGroup: GraphGroup = null!;
  #graph: CountGraph = null!;

  constructor() {
    super();

    this.onUpdate = this.onUpdate.bind(this);
    globalThis.App.game!.setBackgroundColor(COLORS.foreground);

    this.#backgroundPanel = new BackgroundPanel();
    this.#graphLabelGroup = new GraphLabelGroup();
    this.#graphGroup = new GraphGroup({
      updateGraphLabel: (intervalData) => {
        this.#graphLabelGroup.setTimeDetailText(
          intervalData.intervals.length > 0 && intervalData.unit
            ? getDetailText(intervalData)
            : null
        );
      },
    });
    this.#graph = new CountGraph();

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
    this.#graph.alpha = 0;
    this.addChild(
      this.#backgroundPanel,
      this.#graphLabelGroup,
      this.#graphGroup,
      this.#graph
    );
    void this.#loadData();
  }

  protected onUpdate(ticker: Ticker): void {
    this.#graphGroup.update(ticker);
  }

  onResize() {
    this.#backgroundPanel.draw();
    this.#graphLabelGroup.update(true);
  }

  async #loadData(): Promise<void> {
    const rows = await testGetMessages();
    this.#graph.setData(rows);
  }
}
