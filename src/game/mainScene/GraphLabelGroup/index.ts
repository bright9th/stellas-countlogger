import { Container, Text } from "pixi.js";
import { PANEL_PADDING } from "../constants";
import fitTextToHeight from "../../../shared/components/pixijs/Text/fitTextToHeight";
import { TimeDetailGroup } from "./TimeDetailGroup";
import {
  GRAPH_LABEL_COUNT_TEXT,
  DETAIL_BOX_ANIMATION_MS,
  TIME_DETAIL_GROUP_GAP,
  GRAPH_LABEL_TIME_TEXT,
  GRAPH_LABEL_TEXT_COLOR,
} from "./constants";
import { NumberAnimator } from "../../../shared/NumberAnimator";
import { MathUtils } from "../../../shared/MathUtils";
import { Easing } from "../../../shared/MathUtils/Easing";
import { CPUProfiler } from "../../../shared/CPUProfiler";
import type { DetailTextUpdateTextParam } from "./TimeDetailGroup/type";

export class GraphLabelGroup extends Container {
  readonly #profiler = new CPUProfiler(false);

  readonly #countText = new Text({
    text: GRAPH_LABEL_COUNT_TEXT,
    style: {
      fontFamily: "sans-serif",
      fill: GRAPH_LABEL_TEXT_COLOR,
    },
  });
  readonly #timeText = new Text({
    text: GRAPH_LABEL_TIME_TEXT,
    style: {
      fontFamily: "sans-serif",
      fill: GRAPH_LABEL_TEXT_COLOR,
    },
  });
  readonly #timeDetailGroup = new TimeDetailGroup();

  readonly #timeTextPositionAnimator = new NumberAnimator();
  readonly #timeDetailPositionAnimator = new NumberAnimator();
  readonly #timeDetailScaleAnimator = new NumberAnimator();

  constructor() {
    super();

    this.#countText.anchor.set(0.5);
    this.#countText.rotation = -Math.PI / 2;
    this.#countText.scale.y = 0.8;
    this.addChild(this.#countText);

    this.#timeText.anchor.set(0.5);
    this.#timeText.scale.y = 0.8;
    this.addChild(this.#timeText, this.#timeDetailGroup);

    this.#initAnimation();
    void this.update(true);
  }

  #initAnimation() {
    this.#timeTextPositionAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const topLeftPosition = globalThis.App.game!.topLeftPosition;
      const worldSize = globalThis.App.game!.worldSize;
      const timeGroupCentreY =
        topLeftPosition.y + worldSize.y - PANEL_PADDING / 2;
      this.#timeText.position.set(current, timeGroupCentreY);
      return current;
    });
    const topLeftPosition = globalThis.App.game!.topLeftPosition;
    const worldSize = globalThis.App.game!.worldSize;
    const timeGroupCentreX = topLeftPosition.x + worldSize.x / 2;
    this.#timeTextPositionAnimator.setStartValue(timeGroupCentreX);

    this.#timeDetailPositionAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const topLeftPosition = globalThis.App.game!.topLeftPosition;
      const worldSize = globalThis.App.game!.worldSize;
      const timeGroupCentreY =
        topLeftPosition.y + worldSize.y - PANEL_PADDING / 2;
      this.#timeDetailGroup.position.set(current, timeGroupCentreY);
      return current;
    });

    this.#timeDetailScaleAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      this.#timeDetailGroup.scale.set(current, 1);
      return current;
    });
    this.#timeDetailScaleAnimator.setStartValue(0);
  }

  update(resize: boolean = false) {
    this.#profiler.begin();

    const topLeftPosition = globalThis.App.game!.topLeftPosition;
    const worldSize = globalThis.App.game!.worldSize;
    this.#profiler.checkpoint("get-game-position");

    // -------------------- countText --------------------

    if (resize) fitTextToHeight(this.#countText, PANEL_PADDING * 0.7);
    this.#profiler.checkpoint("count-text-height");

    this.#countText.position.set(
      topLeftPosition.x + PANEL_PADDING / 2,
      topLeftPosition.y + worldSize.y / 2
    );
    this.#profiler.checkpoint("count-text-transform");

    const timeGroupCentreX = topLeftPosition.x + worldSize.x / 2;

    // -------------------- timeText & timeDetailGroup --------------------

    if (resize) fitTextToHeight(this.#timeText, PANEL_PADDING * 0.7);
    this.#profiler.checkpoint("time-text-height");

    const detailUpdateResult = this.#timeDetailGroup.update(resize);
    this.#profiler.checkpoint("time-detail-update");
    if (!detailUpdateResult) return;

    // set start value when running update() for the first time
    // start folded (showTimeDetail = false)
    if (this.#timeDetailPositionAnimator.currentValue === null)
      this.#timeDetailPositionAnimator.setStartValue(
        timeGroupCentreX + this.#timeText.width / 2
      );

    if (this.#timeDetailGroup.showTimeDetail) {
      const timeGroupSplitX =
        (this.#timeText.width - this.#timeDetailGroup.detailStaticWidth) / 2;
      this.#timeTextPositionAnimator.animate(
        timeGroupCentreX +
          timeGroupSplitX -
          (this.#timeText.width + TIME_DETAIL_GROUP_GAP) / 2,
        DETAIL_BOX_ANIMATION_MS
      );
      this.#timeDetailPositionAnimator.animate(
        timeGroupCentreX +
          timeGroupSplitX +
          (this.#timeDetailGroup.detailStaticWidth + TIME_DETAIL_GROUP_GAP) / 2,
        DETAIL_BOX_ANIMATION_MS
      );
    } else {
      this.#timeTextPositionAnimator.animate(
        timeGroupCentreX,
        DETAIL_BOX_ANIMATION_MS
      );
      this.#timeDetailPositionAnimator.animate(
        timeGroupCentreX + this.#timeText.width / 2,
        DETAIL_BOX_ANIMATION_MS
      );
    }
    this.#timeDetailScaleAnimator.animate(
      this.#timeDetailGroup.showTimeDetail ? 1 : 0,
      DETAIL_BOX_ANIMATION_MS
    );
    this.#profiler.checkpoint("time-detail-animate");

    this.#profiler.logRecordString("label-group-update");
  }

  updateTimeDetailText(param: DetailTextUpdateTextParam) {
    this.#timeDetailGroup.updateText(param);
    this.update();
  }
}
