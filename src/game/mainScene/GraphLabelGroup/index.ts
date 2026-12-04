import { Graphics, Text, Ticker } from "pixi.js";
import { PANEL_PADDING } from "../const";
import fitTextToHeight from "../../../shared/components/pixijs/Text/fitTextToHeight";
import { TimeDetailGroup } from "./TimeDetailGroup";
import { CountDetailGroup } from "./CountDetailGroup";
import {
  GRAPH_LABEL_COUNT_TEXT,
  DETAIL_BOX_ANIMATION_MS,
  DETAIL_GROUP_GAP,
  GRAPH_LABEL_TIME_TEXT,
  GRAPH_LABEL_TEXT_COLOR,
  COUNT_LOADING_SPINNER_SIZE,
} from "./const";
import { NumberAnimator } from "../../../shared/NumberAnimator";
import { MathUtils } from "../../../shared/MathUtils";
import { Easing } from "../../../shared/MathUtils/Easing";
import { CPUProfiler } from "../../../shared/CPUProfiler";
import type { DetailTextUpdateTextParam } from "./TimeDetailGroup/type";
import { CContainer } from "../../../shared/components/pixijs/Container";

export class GraphLabelGroup extends CContainer {
  readonly #profiler = new CPUProfiler(false);

  readonly #countText = new Text({
    text: GRAPH_LABEL_COUNT_TEXT,
    style: {
      fontFamily: "sans-serif",
      fill: GRAPH_LABEL_TEXT_COLOR,
    },
  });
  readonly #countDetailGroup = new CountDetailGroup();
  readonly #countTextPositionAnimator = new NumberAnimator();
  readonly #countDetailPositionAnimator = new NumberAnimator();
  readonly #countDetailScaleAnimator = new NumberAnimator();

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
  readonly #countLoadingSpinner = new Graphics()
    .rect(
      -COUNT_LOADING_SPINNER_SIZE / 2,
      -COUNT_LOADING_SPINNER_SIZE / 2,
      COUNT_LOADING_SPINNER_SIZE,
      COUNT_LOADING_SPINNER_SIZE
    )
    .stroke({
      color: GRAPH_LABEL_TEXT_COLOR,
      width: COUNT_LOADING_SPINNER_SIZE / 6.7,
      alpha: 1,
    });

  constructor() {
    super();

    this.#countText.anchor.set(0.5);
    this.#countText.scale.y = 0.8;
    this.#countText.rotation = this.#countDetailGroup.rotation = -Math.PI / 2;
    this.addChild(this.#countText, this.#countDetailGroup);

    this.#timeText.anchor.set(0.5);
    this.#timeText.scale.y = 0.8;
    this.addChild(this.#timeText, this.#timeDetailGroup);
    this.#countLoadingSpinner.visible = false;
    this.addChild(this.#countLoadingSpinner);

    this.#initAnimation();
    void this.updateLayout(true);
  }

  #initAnimation() {
    this.#countTextPositionAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const countGroupCentreX =
        globalThis.App.game!.topLeftPosition.x + PANEL_PADDING / 2;
      this.#countText.position.set(countGroupCentreX, current);
      return current;
    });
    this.#countTextPositionAnimator.setStartValue(
      globalThis.App.game!.centerPosition.y
    );
    this.#countDetailPositionAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const countGroupCentreX =
        globalThis.App.game!.topLeftPosition.x + PANEL_PADDING / 2;
      this.#countDetailGroup.position.set(countGroupCentreX, current);
      return current;
    });
    this.#countDetailScaleAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      this.#countDetailGroup.scale.set(current, 1);
      return current;
    });
    this.#countDetailScaleAnimator.setStartValue(0);

    this.#timeTextPositionAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const timeGroupCentreY =
        globalThis.App.game!.bottomRightPosition.y - PANEL_PADDING / 2;
      this.#timeText.position.set(current, timeGroupCentreY);
      return current;
    });
    this.#timeTextPositionAnimator.setStartValue(
      globalThis.App.game!.centerPosition.x
    );
    this.#timeDetailPositionAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      const timeGroupCentreY =
        globalThis.App.game!.bottomRightPosition.y - PANEL_PADDING / 2;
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

  updateLayout(resize: boolean = false) {
    this.#profiler.begin();

    // -------------------- countText & countDetailGroup --------------------

    const countGroupCentreY = globalThis.App.game!.centerPosition.y;

    if (resize) fitTextToHeight(this.#countText, PANEL_PADDING * 0.7);
    this.#profiler.checkpoint("count-text-height");

    // HACK the result won't fucking turn true, so let it update on any trigger
    // const countDetailUpdateResult = this.#countDetailGroup.update(resize);
    this.#countDetailGroup.update(resize);
    this.#profiler.checkpoint("count-detail-update");
    // if (countDetailUpdateResult || true) {
    // set start value when running update() for the first time
    // start folded (loading = false)
    if (this.#countDetailPositionAnimator.currentValue === null)
      this.#countDetailPositionAnimator.setStartValue(
        countGroupCentreY - this.#countText.width / 2
      );

    if (this.#countDetailGroup.loading) {
      const countGroupSplitY =
        (this.#countDetailGroup.detailStaticWidth - this.#countText.width) / 2;
      this.#countTextPositionAnimator.animate(
        countGroupCentreY +
          countGroupSplitY +
          (this.#countText.width + DETAIL_GROUP_GAP) / 2,
        DETAIL_BOX_ANIMATION_MS
      );
      this.#countDetailPositionAnimator.animate(
        countGroupCentreY +
          countGroupSplitY -
          (this.#countDetailGroup.detailStaticWidth + DETAIL_GROUP_GAP) / 2,
        DETAIL_BOX_ANIMATION_MS
      );
    } else {
      this.#countTextPositionAnimator.animate(
        countGroupCentreY,
        DETAIL_BOX_ANIMATION_MS
      );
      this.#countDetailPositionAnimator.animate(
        countGroupCentreY - this.#countText.width / 2,
        DETAIL_BOX_ANIMATION_MS
      );
    }
    this.#countDetailScaleAnimator.animate(
      this.#countDetailGroup.loading ? 1 : 0,
      DETAIL_BOX_ANIMATION_MS
    );
    // }
    this.#profiler.checkpoint("count-text-transform");

    // -------------------- timeText & timeDetailGroup --------------------

    const timeGroupCentreX = globalThis.App.game!.centerPosition.x;

    if (resize) fitTextToHeight(this.#timeText, PANEL_PADDING * 0.7);
    this.#profiler.checkpoint("time-text-height");

    const timeDetailUpdateResult = this.#timeDetailGroup.update(resize);
    this.#profiler.checkpoint("time-detail-update");
    if (timeDetailUpdateResult) {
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
            (this.#timeText.width + DETAIL_GROUP_GAP) / 2,
          DETAIL_BOX_ANIMATION_MS
        );
        this.#timeDetailPositionAnimator.animate(
          timeGroupCentreX +
            timeGroupSplitX +
            (this.#timeDetailGroup.detailStaticWidth + DETAIL_GROUP_GAP) / 2,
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
    }
    this.#profiler.checkpoint("time-detail-animate");

    this.#profiler.logRecordString("label-group-update");
  }

  updateTimeDetailText(param: DetailTextUpdateTextParam) {
    this.#timeDetailGroup.updateText(param);
    this.updateLayout();
  }

  setCountLoading(loading: boolean) {
    this.#countDetailGroup.setLoading(loading);
    this.#countLoadingSpinner.visible = loading;
    this.updateLayout();
    if (loading) this.#positionCountLoadingSpinner();
  }

  setMobile(mobile: boolean) {
    this.#countText.visible = !mobile;
    this.#countDetailGroup.setMobile(mobile);
    this.#timeDetailGroup.setMobile(mobile);
  }

  protected onUpdate(ticker: Ticker) {
    if (!this.#countDetailGroup.loading) return;
    this.#positionCountLoadingSpinner();
    this.#countLoadingSpinner.rotation += 0.02 * ticker.deltaTime;
  }

  get loadingSpinnerOverlay() {
    return this.#countLoadingSpinner;
  }

  #positionCountLoadingSpinner() {
    this.#countLoadingSpinner.position.set(
      globalThis.App.game!.centerPosition.x,
      globalThis.App.game!.centerPosition.y
    );
    this.#countLoadingSpinner.alpha = 0.5;
  }
}
