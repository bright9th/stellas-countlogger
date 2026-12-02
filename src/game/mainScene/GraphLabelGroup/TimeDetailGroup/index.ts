import { Container, Sprite, Text, Texture } from "pixi.js";
import { PANEL_PADDING } from "../../constants";
import fitTextToHeight from "../../../../shared/components/pixijs/Text/fitTextToHeight";
import {
  DETAIL_BOX_PAD,
  DETAIL_BOX_WIDTH,
  DETAIL_BOX_HEIGHT,
  DETAIL_BOX_ANIMATION_MS,
  DETAIL_WIDTH_ANIMATE_THRESHOLD,
  TIME_DETAIL_DEFAULT_TEXT,
  GRAPH_LABEL_TEXT_COLOR,
} from "../constants";
import { MathUtils } from "../../../../shared/MathUtils";
import { Easing } from "../../../../shared/MathUtils/Easing";
import { NumberAnimator } from "../../../../shared/NumberAnimator";
import type { DetailTextUpdateTextParam } from "./type";
import getDetailText from "./getDetailText";
import { UnitDateFormatter } from "./getDetailText/UnitDateFormatter";

export class TimeDetailGroup extends Container {
  readonly #boxLeft = new Sprite(Texture.WHITE);
  readonly #boxRight = new Sprite(Texture.WHITE);
  readonly #textMask = new Sprite(Texture.WHITE);
  readonly #timeDetailText = new Text({
    text: TIME_DETAIL_DEFAULT_TEXT,
    style: {
      fontFamily: "sans-serif",
      fill: GRAPH_LABEL_TEXT_COLOR,
    },
  });

  #showTimeDetail = true;
  get showTimeDetail() {
    return this.#showTimeDetail;
  }

  #detailStaticWidth = 0;
  get detailStaticWidth() {
    return this.#detailStaticWidth;
  }

  readonly #widthAnimator = new NumberAnimator();

  constructor() {
    super();

    this.#timeDetailText.anchor.set(0.5);
    this.#timeDetailText.mask = this.#textMask;
    this.#textMask.anchor.set(0.5);

    this.#boxLeft.anchor.set(0.5);
    this.#boxLeft.tint = GRAPH_LABEL_TEXT_COLOR;
    this.#boxRight.anchor.set(0.5);
    this.#boxRight.tint = GRAPH_LABEL_TEXT_COLOR;

    this.addChild(
      this.#timeDetailText,
      this.#textMask,
      this.#boxLeft,
      this.#boxRight
    );

    this.#widthAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      this.#drawBox(current);
      this.#drawMask(current);
      return current;
    });
    this.#widthAnimator.setStartValue(0);

    this.update(true);
  }

  update(resize: boolean = false): boolean {
    if (!this.#showTimeDetail) {
      return this.#animate(null);
    }

    if (resize) fitTextToHeight(this.#timeDetailText, PANEL_PADDING * 0.6);

    const newStaticWidth = this.#timeDetailText.width + DETAIL_BOX_PAD * 2;
    if (
      !resize &&
      Math.abs(this.#detailStaticWidth - newStaticWidth) <=
        DETAIL_WIDTH_ANIMATE_THRESHOLD
    )
      return false;
    this.#detailStaticWidth = newStaticWidth;

    return this.#animate(this.#detailStaticWidth);
  }
  #animate(width: number | null): boolean {
    if (!width) width = 0;
    if (width === this.#widthAnimator.targetValue) return false;
    this.#widthAnimator.animate(width, DETAIL_BOX_ANIMATION_MS);
    return true;
  }
  #drawBox(width: number) {
    this.#boxLeft.position.x = -width / 2;
    this.#boxLeft.setSize(DETAIL_BOX_WIDTH, DETAIL_BOX_HEIGHT);
    this.#boxRight.position.x = width / 2;
    this.#boxRight.setSize(DETAIL_BOX_WIDTH, DETAIL_BOX_HEIGHT);
  }
  #drawMask(width: number) {
    this.#textMask.setSize(width, DETAIL_BOX_HEIGHT);
  }

  #sharedFormatter = new UnitDateFormatter();
  #sharedDateStart = new Date();
  #sharedDateEnd = new Date();
  updateText(param: DetailTextUpdateTextParam) {
    this.#setText(
      getDetailText(
        param,
        this.#sharedFormatter,
        this.#sharedDateStart,
        this.#sharedDateEnd
      )
    );
  }
  #setText(content: string | null) {
    this.#showTimeDetail = !!content;
    if (!content) return;
    this.#timeDetailText.text = content;
  }
}
