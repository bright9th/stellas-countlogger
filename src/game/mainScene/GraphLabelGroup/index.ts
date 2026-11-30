import { Container, Text } from "pixi.js";
import { COLORS } from "../../../shared/constants/colors";
import { PANEL_PADDING } from "../constants";
import fitTextToHeight from "../../../shared/components/pixijs/Text/fitTextToHeight";
import { TimeDetailGroup } from "./TimeDetailGroup";
import { DETAIL_BOX_ANIMATION_MS, TIME_DETAIL_GROUP_GAP } from "./constants";
import { NumberAnimator } from "../../../shared/NumberAnimator";
import { MathUtils } from "../../../shared/MathUtils";
import { Easing } from "../../../shared/MathUtils/Easing";
import { CPUProfiler } from "../../../shared/CPUProfiler";

export class GraphLabelGroup extends Container {
  readonly #profiler = new CPUProfiler(false);

  readonly #countText = new Text({
    text: "C O U N T",
    style: {
      fontFamily: "sans-serif",
      fill: COLORS.dark,
    },
  });
  readonly #timeText = new Text({
    text: "T I M E",
    style: {
      fontFamily: "sans-serif",
      fill: COLORS.dark,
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

  #updateLock = false;
  async update(resize: boolean = false) {
    if (this.#updateLock) return;
    this.#updateLock = true;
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
    if (!detailUpdateResult) {
      this.#updateLock = false;
      return;
    }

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
    this.#updateLock = false;
  }

  setTimeDetailText(content: string | null) {
    this.#timeDetailGroup.setText(content);
    void this.update();
  }
}
