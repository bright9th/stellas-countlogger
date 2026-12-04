import { Container, Sprite, Text, Texture } from "pixi.js";
import { PANEL_PADDING } from "../../constants";
import fitTextToHeight from "../../../../shared/components/pixijs/Text/fitTextToHeight";
import {
  COUNT_DETAIL_DEFAULT_TEXT,
  DETAIL_BOX_ANIMATION_MS,
  DETAIL_BOX_HEIGHT,
  DETAIL_BOX_PAD,
  DETAIL_BOX_WIDTH,
  DETAIL_WIDTH_ANIMATE_THRESHOLD,
  GRAPH_LABEL_TEXT_COLOR,
} from "../constants";
import { MathUtils } from "../../../../shared/MathUtils";
import { Easing } from "../../../../shared/MathUtils/Easing";
import { NumberAnimator } from "../../../../shared/NumberAnimator";

export class CountDetailGroup extends Container {
  readonly #boxTop = new Sprite(Texture.WHITE);
  readonly #boxBottom = new Sprite(Texture.WHITE);
  readonly #textMask = new Sprite(Texture.WHITE);
  readonly #text = new Text({
    text: COUNT_DETAIL_DEFAULT_TEXT,
    style: {
      fontFamily: "sans-serif",
      fill: GRAPH_LABEL_TEXT_COLOR,
    },
  });

  #loading = false;
  get loading() {
    return this.#loading;
  }

  #detailStaticWidth = 0;
  get detailStaticWidth() {
    return this.#detailStaticWidth;
  }

  readonly #widthAnimator = new NumberAnimator();

  constructor() {
    super();

    this.#text.anchor.set(0.5);
    this.#text.mask = this.#textMask;
    this.#textMask.anchor.set(0.5);

    this.#boxTop.anchor.set(0.5);
    this.#boxBottom.anchor.set(0.5);
    this.#boxTop.tint = GRAPH_LABEL_TEXT_COLOR;
    this.#boxBottom.tint = GRAPH_LABEL_TEXT_COLOR;

    this.addChild(this.#text, this.#textMask, this.#boxTop, this.#boxBottom);

    this.#widthAnimator.setFunc((startValue, targetValue, t) => {
      const current = MathUtils.lerp(startValue, targetValue, Easing.out(t));
      this.#drawBox(current);
      this.#drawMask(current);
      return current;
    });
    this.#widthAnimator.setStartValue(0);

    this.update(true);
  }

  setLoading(loading: boolean) {
    if (this.#loading === loading) return false;
    this.#loading = loading;
    this.update(true);
    return true;
  }

  update(resize: boolean = false): boolean {
    if (resize) fitTextToHeight(this.#text, PANEL_PADDING * 0.6);
    if (!this.#loading) return this.#animate(0);

    const newStaticWidth = this.#text.width + DETAIL_BOX_PAD * 2;
    if (
      !resize &&
      Math.abs(this.#detailStaticWidth - newStaticWidth) <=
        DETAIL_WIDTH_ANIMATE_THRESHOLD
    )
      return false;
    this.#detailStaticWidth = newStaticWidth;

    return this.#animate(newStaticWidth);
  }
  #animate(width: number): boolean {
    if (width === this.#widthAnimator.targetValue) return false;
    this.#widthAnimator.animate(width, DETAIL_BOX_ANIMATION_MS);
    return true;
  }
  #drawBox(width: number) {
    this.#boxTop.position.x = -width / 2;
    this.#boxTop.setSize(DETAIL_BOX_WIDTH, DETAIL_BOX_HEIGHT);
    this.#boxBottom.position.x = width / 2;
    this.#boxBottom.setSize(DETAIL_BOX_WIDTH, DETAIL_BOX_HEIGHT);
  }
  #drawMask(width: number) {
    this.#textMask.setSize(width, DETAIL_BOX_HEIGHT);
  }
}
