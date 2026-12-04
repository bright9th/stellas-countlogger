import { Graphics } from "pixi.js";
import { COLORS } from "../../shared/constants/colors";
import { getPanelHorizontalPadding, PANEL_PADDING } from "./const";

export class BackgroundPanel extends Graphics {
  draw() {
    this.clear();
    const topLeftPosition = globalThis.App.game!.topLeftPosition;
    const worldSize = globalThis.App.game!.worldSize;
    const horizontalPadding = getPanelHorizontalPadding();
    this.rect(
      topLeftPosition.x + horizontalPadding,
      topLeftPosition.y + PANEL_PADDING,
      worldSize.x - horizontalPadding * 2,
      worldSize.y - PANEL_PADDING * 2
    );
    this.fill(COLORS.foreground);
    this.stroke({ color: COLORS.dark, width: 2 });
  }
}
