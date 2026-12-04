import {
  Container,
  FederatedPointerEvent,
  FederatedWheelEvent,
  Graphics,
  Rectangle,
  Sprite,
  Text,
  Texture,
} from "pixi.js";
import { getPanelHorizontalPadding, PANEL_PADDING } from "../../const";
import { COLORS } from "../../../../shared/constants/colors";
import { err } from "../../../../shared/log";
import { GRAPH_AXIS_HORIZONTAL_RANGE } from "../shared/GraphAxis/const";
import type { CountGraphPoint } from "./data";
import {
  PLOT_TARGET_POINT_SPACING,
  PLOT_POINT_RADIUS,
  PLOT_HIT_RADIUS,
  BACKGROUND_REVEAL_DELAY_YEARS,
  YEAR_DURATION,
} from "./const";

type PlotCallbacks = {
  startDragging: (event: FederatedPointerEvent) => void;
  globalDragging: (event: FederatedPointerEvent) => void;
  stopDragging: () => void;
  zoom: (event: FederatedWheelEvent) => void;
};

type PointPosition = { x: number; y: number; point: CountGraphPoint };

export class Plot extends Container {
  readonly #mask = new Graphics();
  readonly #leftBackground = new Sprite(Texture.EMPTY);
  readonly #rightBackground = new Sprite(Texture.EMPTY);
  readonly #leftBackgroundMask = new Graphics();
  readonly #rightBackgroundMask = new Graphics();
  readonly #drawing = new Graphics();
  readonly #tooltipLayer = new Container();
  readonly #tooltipBackground = new Graphics();
  readonly #tooltipText = new Text({
    text: "",
    style: {
      fontFamily: "sans-serif",
      fontSize: 18,
      fill: COLORS.foreground,
      lineHeight: 24,
    },
  });
  #points: CountGraphPoint[] = [];
  #positions: PointPosition[] = [];
  #historyBounds: { start: number; end: number } | null = null;
  #backgroundLoaded = false;
  #callbacks: PlotCallbacks | null = null;
  #bounds = { left: 0, right: 0, top: 0, bottom: 0 };
  #plotBounds = { left: 0, right: 0, top: 0, bottom: 0 };

  constructor() {
    super();
    this.eventMode = "static";
    this.cursor = "move";
    this.#leftBackground.alpha = 0.5;
    this.#rightBackground.alpha = 0.5;
    this.#leftBackground.mask = this.#leftBackgroundMask;
    this.#rightBackground.mask = this.#rightBackgroundMask;
    this.#drawing.mask = this.#mask;
    this.#tooltipText.position.set(12, 10);
    this.#tooltipLayer.addChild(this.#tooltipBackground, this.#tooltipText);
    this.addChild(
      this.#mask,
      this.#leftBackground,
      this.#rightBackground,
      this.#drawing,
      this.#leftBackgroundMask,
      this.#rightBackgroundMask
    );
    this.#tooltipBackground.visible = false;
    this.#tooltipText.visible = false;
    this.on("pointerdown", (event) => this.#callbacks?.startDragging(event));
    this.on("globalpointermove", (event) => {
      this.#callbacks?.globalDragging(event);
      this.#handlePointerMove(event);
    });
    this.on("pointermove", (event) => this.#handlePointerMove(event));
    this.on("pointerup", () => this.#callbacks?.stopDragging());
    this.on("pointerupoutside", () => this.#callbacks?.stopDragging());
    this.on("pointercancel", () => this.#callbacks?.stopDragging());
    this.on("wheel", (event) => this.#callbacks?.zoom(event));
    void this.#loadBackgroundTexture();
  }

  setCallbacks(callbacks: PlotCallbacks) {
    this.#callbacks = callbacks;
  }

  setPointerEventsEnabled(enabled: boolean) {
    this.eventMode = enabled ? "static" : "none";
  }

  setData(points: CountGraphPoint[]) {
    this.#points = points;
  }

  get tooltipLayer() {
    return this.#tooltipLayer;
  }

  setHistoryBounds(start: number, end: number) {
    this.#historyBounds = { start, end };
  }

  get targetPointCount() {
    const horizontalPadding = getPanelHorizontalPadding();
    return Math.max(
      1,
      Math.floor(
        (globalThis.App.game!.worldSize.x - horizontalPadding * 2) /
          PLOT_TARGET_POINT_SPACING
      )
    );
  }

  getCountRange(timeRange: { start: number; end: number }) {
    const topLeft = globalThis.App.game!.topLeftPosition;
    const bottomRight = globalThis.App.game!.bottomRightPosition;
    const horizontalPadding = getPanelHorizontalPadding() * 2;
    const left = topLeft.x + horizontalPadding;
    const right = bottomRight.x - horizontalPadding;
    const xStart = (left + right) / 2 - GRAPH_AXIS_HORIZONTAL_RANGE / 2;
    const values = this.#points
      .filter((point) => point.count !== null)
      .map((point) => ({
        x:
          xStart +
          ((point.timestamp - timeRange.start) /
            (timeRange.end - timeRange.start)) *
            GRAPH_AXIS_HORIZONTAL_RANGE,
        count: point.count!,
      }))
      .filter(({ x }) => x >= left && x <= right)
      .map(({ count }) => count);

    if (values.length === 0) return null;
    const first = values[0];
    if (values.length === 1) return { start: first - 0.5, end: first + 0.5 };
    const last = values[values.length - 1];
    if (first === last) return { start: first - 0.5, end: last + 0.5 };
    return { start: Math.min(first, last), end: Math.max(first, last) };
  }

  update(
    timeRange: { start: number; end: number },
    countRange: { start: number; end: number }
  ) {
    const topLeft = globalThis.App.game!.topLeftPosition;
    const bottomRight = globalThis.App.game!.bottomRightPosition;
    const horizontalPadding = getPanelHorizontalPadding();
    this.#bounds = {
      left: topLeft.x + horizontalPadding,
      right: bottomRight.x - horizontalPadding,
      top: topLeft.y + PANEL_PADDING,
      bottom: bottomRight.y - PANEL_PADDING,
    };
    this.#plotBounds = {
      left: topLeft.x + horizontalPadding * 2,
      right: bottomRight.x - horizontalPadding * 2,
      top: topLeft.y + PANEL_PADDING * 2,
      bottom: bottomRight.y - PANEL_PADDING * 2,
    };
    this.hitArea = new Rectangle(
      this.#bounds.left,
      this.#bounds.top,
      Math.max(0, this.#bounds.right - this.#bounds.left),
      Math.max(0, this.#bounds.bottom - this.#bounds.top)
    );
    this.#mask.clear();
    this.#mask
      .rect(
        this.#bounds.left,
        this.#bounds.top,
        this.#bounds.right - this.#bounds.left,
        this.#bounds.bottom - this.#bounds.top
      )
      .fill(COLORS.foreground);

    const xStart =
      (this.#plotBounds.left + this.#plotBounds.right) / 2 -
      GRAPH_AXIS_HORIZONTAL_RANGE / 2;
    const xEnd = xStart + GRAPH_AXIS_HORIZONTAL_RANGE;
    this.#positions = this.#points.map((point) => ({
      x:
        xStart +
        ((point.timestamp - timeRange.start) /
          (timeRange.end - timeRange.start)) *
          (xEnd - xStart),
      y: 0,
      point,
    }));
    for (const position of this.#positions) {
      position.y =
        this.#plotBounds.bottom -
        (((position.point.count ?? countRange.start) - countRange.start) /
          (countRange.end - countRange.start)) *
          (this.#plotBounds.bottom - this.#plotBounds.top);
    }
    this.#draw(timeRange);
  }

  #draw(timeRange: { start: number; end: number }) {
    this.#drawing.clear();
    this.#drawHistoryBounds(timeRange);
    this.#updateBackgrounds(timeRange);
    this.#drawNormalConnections();

    for (const { x, y, point } of this.#positions) {
      if (point.error === "format") {
        this.#drawing
          .moveTo(x, this.#bounds.top)
          .lineTo(x, this.#bounds.bottom)
          .stroke({ width: 3, color: 0xff0000, alpha: 1 });
      } else if (point.error === "comparison") {
        this.#drawing.circle(x, y, PLOT_POINT_RADIUS).fill(0xff0000);
      } else {
        this.#drawing.circle(x, y, PLOT_POINT_RADIUS).fill(COLORS.accent);
        this.#drawing
          .circle(x, y, PLOT_POINT_RADIUS * 0.45)
          .fill(COLORS.foreground);
      }
    }
  }

  #drawHistoryBounds(timeRange: { start: number; end: number }) {
    if (!this.#historyBounds) return;
    const xStart =
      (this.#plotBounds.left + this.#plotBounds.right) / 2 -
      GRAPH_AXIS_HORIZONTAL_RANGE / 2;
    for (const timestamp of [
      this.#historyBounds.start,
      this.#historyBounds.end,
    ]) {
      const x =
        xStart +
        ((timestamp - timeRange.start) / (timeRange.end - timeRange.start)) *
          GRAPH_AXIS_HORIZONTAL_RANGE;
      if (x < this.#bounds.left || x > this.#bounds.right) continue;
      for (let y = this.#plotBounds.top; y < this.#plotBounds.bottom; y += 9) {
        this.#drawing
          .moveTo(x, y)
          .lineTo(x, Math.min(y + 4, this.#plotBounds.bottom))
          .stroke({ width: 3, color: COLORS.dark, alpha: 1 });
      }
    }
  }

  #updateBackgrounds(timeRange: { start: number; end: number }) {
    const historyBounds = this.#historyBounds;
    if (!historyBounds || !this.#backgroundLoaded) {
      this.#leftBackground.visible = false;
      this.#rightBackground.visible = false;
      this.#leftBackgroundMask.clear();
      this.#rightBackgroundMask.clear();
      return;
    }

    const imageHeight = this.#bounds.bottom - this.#bounds.top;
    const imageWidth =
      imageHeight *
      (this.#leftBackground.texture.width /
        this.#leftBackground.texture.height);
    const leftYearsPast =
      (historyBounds.start - timeRange.start) / YEAR_DURATION;
    const rightYearsPast = (timeRange.end - historyBounds.end) / YEAR_DURATION;

    this.#updateBackground(
      this.#leftBackground,
      this.#leftBackgroundMask,
      leftYearsPast,
      imageWidth,
      imageHeight,
      true
    );
    this.#updateBackground(
      this.#rightBackground,
      this.#rightBackgroundMask,
      rightYearsPast,
      imageWidth,
      imageHeight,
      false
    );
  }

  #updateBackground(
    sprite: Sprite,
    mask: Graphics,
    yearsPast: number,
    naturalWidth: number,
    height: number,
    fromLeft: boolean
  ) {
    mask.clear();
    const traveledPixels = Math.max(
      0,
      Math.floor(yearsPast - BACKGROUND_REVEAL_DELAY_YEARS)
    );
    sprite.visible = traveledPixels > 0 && height > 0;
    if (!sprite.visible) return;

    const centerX = (this.#bounds.left + this.#bounds.right) / 2;
    const centerTravel =
      (this.#bounds.right - this.#bounds.left + naturalWidth) / 2;
    const stretchWidth = Math.max(0, traveledPixels - centerTravel);
    const width = naturalWidth + stretchWidth;
    const x =
      stretchWidth > 0
        ? centerX - width / 2
        : fromLeft
          ? this.#bounds.left - naturalWidth + traveledPixels
          : this.#bounds.right - traveledPixels;
    sprite.position.set(x, this.#bounds.top);
    sprite.width = width;
    sprite.height = height;

    mask
      .rect(
        this.#bounds.left,
        this.#bounds.top,
        this.#bounds.right - this.#bounds.left,
        height
      )
      .fill(0xffffff);
  }

  #drawNormalConnections() {
    let previous: PointPosition | null = null;
    let previousIndex = -1;
    for (let index = 0; index < this.#positions.length; index += 1) {
      const position = this.#positions[index];
      if (position.point.error !== null) continue;
      if (previous) {
        if (position.point.timestamp === previous.point.timestamp) {
          previous = position;
          previousIndex = index;
          continue;
        }

        if (index - previousIndex === 1) {
          this.#strokeSegment(
            previous.x,
            previous.y,
            position.x,
            position.y,
            false
          );
        } else {
          this.#strokeSegment(
            previous.x,
            previous.y,
            position.x,
            position.y,
            true
          );
        }
      }
      previous = position;
      previousIndex = index;
    }
  }

  #strokeSegment(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dashed: boolean
  ) {
    if (!dashed) {
      this.#drawing
        .moveTo(x1, y1)
        .lineTo(x2, y2)
        .stroke({ width: 2, color: COLORS.secondary, alpha: 1 });
      return;
    }

    const length = Math.hypot(x2 - x1, y2 - y1);
    const dashLength = 8;
    const gapLength = 6;
    for (let offset = 0; offset < length; offset += dashLength + gapLength) {
      const end = Math.min(offset + dashLength, length);
      const startRatio = offset / length;
      const endRatio = end / length;
      this.#drawing
        .moveTo(x1 + (x2 - x1) * startRatio, y1 + (y2 - y1) * startRatio)
        .lineTo(x1 + (x2 - x1) * endRatio, y1 + (y2 - y1) * endRatio)
        .stroke({ width: 2, color: COLORS.secondary, alpha: 0.5 });
    }
  }

  async #loadBackgroundTexture() {
    try {
      const image = new Image();
      image.src = `${import.meta.env.BASE_URL}kohaku.jpg`;
      await image.decode();
      const texture = Texture.from(image);
      this.#leftBackground.texture = texture;
      this.#rightBackground.texture = texture;
      this.#backgroundLoaded = true;
    } catch (error) {
      err("[PLOT:BACKGROUND]", "Could not load graph background:", error);
    }
  }

  #handlePointerMove(event: FederatedPointerEvent) {
    const pointer = event.getLocalPosition(this);
    const hovered = this.#hitTest(pointer.x, pointer.y);
    this.cursor = hovered ? "pointer" : "move";
    if (!hovered) {
      this.#tooltipBackground.visible = false;
      this.#tooltipText.visible = false;
      return;
    }

    const { point } = hovered;
    const date = new Date(point.timestamp)
      .toISOString()
      .replace("T", " ")
      .replace(/\.\d{3}Z$/, " UTC");
    const value =
      point.count === null
        ? `Content: ${point.content}`
        : `Count: ${String(point.count)}`;
    this.#tooltipText.text = `${date}\n${value}\nAuthor: ${point.username ?? "Unknown"}`;
    this.#tooltipText.visible = true;
    const padding = 10;
    const width = this.#tooltipText.width + padding * 2;
    const height = this.#tooltipText.height + padding * 2;
    const positionX =
      pointer.x + width + 16 > this.#bounds.right
        ? pointer.x - width - 12
        : pointer.x + 12;
    const positionY =
      pointer.y + height + 16 > this.#bounds.bottom
        ? pointer.y - height - 12
        : pointer.y + 12;
    const clampedX = Math.max(
      this.#bounds.left,
      Math.min(positionX, this.#bounds.right - width)
    );
    const clampedY = Math.max(
      this.#bounds.top,
      Math.min(positionY, this.#bounds.bottom - height)
    );
    this.#tooltipText.position.set(clampedX + padding, clampedY + padding);
    this.#tooltipBackground.clear();
    this.#tooltipBackground
      .roundRect(clampedX, clampedY, width, height, 6)
      .fill({ color: COLORS.dark, alpha: 0.95 })
      .stroke({ color: COLORS.foreground, alpha: 0.8, width: 1 });
    this.#tooltipBackground.visible = true;
  }

  #hitTest(x: number, y: number): PointPosition | null {
    for (const position of this.#positions) {
      const { point } = position;
      if (point.error === "format") {
        if (
          Math.abs(position.x - x) <= PLOT_HIT_RADIUS &&
          y >= this.#bounds.top &&
          y <= this.#bounds.bottom
        )
          return position;
      } else if (
        Math.hypot(position.x - x, position.y - y) <= PLOT_HIT_RADIUS
      ) {
        return position;
      }
    }

    let previous: PointPosition | null = null;
    for (const position of this.#positions) {
      if (position.point.error !== null) continue;
      if (previous) {
        const distance = this.#distanceToSegment(
          x,
          y,
          previous.x,
          previous.y,
          position.x,
          position.y
        );
        if (distance <= PLOT_HIT_RADIUS)
          return this.#distance(x, y, previous.x, previous.y) <
            this.#distance(x, y, position.x, position.y)
            ? previous
            : position;
      }
      previous = position;
    }
    return null;
  }

  #distance(x1: number, y1: number, x2: number, y2: number) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  #distanceToSegment(
    x: number,
    y: number,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lengthSquared = dx * dx + dy * dy;
    if (lengthSquared === 0) return this.#distance(x, y, x1, y1);
    const t = Math.max(
      0,
      Math.min(1, ((x - x1) * dx + (y - y1) * dy) / lengthSquared)
    );
    return this.#distance(x, y, x1 + t * dx, y1 + t * dy);
  }
}
