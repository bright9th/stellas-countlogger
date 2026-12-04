import { Application, Container } from "pixi.js";
import { COLORS } from "../shared/constants/colors";
import { LoadingScene } from "./loadingScene";
import type { CContainer } from "../shared/components/pixijs/Container";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "../shared/constants/canvas";
import { isMobileDevice } from "./loadingScene/deviceCapability";
import { MAIN_TITLE_FONT_FAMILY } from "./mainScene/const";

export class Game {
  #initialized: boolean = false;
  #mobileAccessBlocked = isMobileDevice();
  #app: Application;
  get app() {
    return this.#app;
  }
  #container!: Container; // for resizing
  get container() {
    return this.#container;
  }
  get topLeftPosition() {
    const { x, y, scale } = globalThis.App.game!.container;
    return {
      x: -x / scale.x,
      y: -y / scale.y,
    };
  }
  get bottomRightPosition() {
    const topLeftPosition = this.topLeftPosition;
    return {
      x: DESIGN_WIDTH - topLeftPosition.x,
      y: DESIGN_HEIGHT - topLeftPosition.y,
    };
  }
  get centerPosition() {
    const topLeftPosition = this.topLeftPosition;
    const bottomRightPosition = this.bottomRightPosition;
    return {
      x: (topLeftPosition.x + bottomRightPosition.x) / 2,
      y: (topLeftPosition.y + bottomRightPosition.y) / 2,
    };
  }
  get worldSize() {
    return {
      x: this.bottomRightPosition.x - this.topLeftPosition.x,
      y: this.bottomRightPosition.y - this.topLeftPosition.y,
    };
  }

  #currentScene!: CContainer; // TODO make scene manager
  #resolveMobileProceed: (() => void) | null = null;
  #mobileProceedPromise: Promise<void> | null = null;
  get mobileAccessBlocked() {
    return this.#mobileAccessBlocked;
  }

  waitForMobileProceed(): Promise<void> {
    if (!this.#mobileAccessBlocked) return Promise.resolve();
    if (!this.#mobileProceedPromise) {
      this.#mobileProceedPromise = new Promise((resolve) => {
        this.#resolveMobileProceed = resolve;
      });
    }
    return this.#mobileProceedPromise;
  }

  #proceedAnyway = () => {
    if (!this.#mobileAccessBlocked) return;
    this.#mobileAccessBlocked = false;
    this.#resolveMobileProceed?.();
    this.#resolveMobileProceed = null;
  };

  constructor() {
    this.#app = new Application();
  }

  async init(): Promise<void> {
    if (this.#initialized) return;

    await this.#app.init({
      resizeTo: window,
      background: COLORS.background,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    this.#app.stage.eventMode = "static";

    this.#container = new Container();
    this.#app.stage.addChild(this.#container);

    const loadingScene = (this.#currentScene = new LoadingScene(
      this.#mobileAccessBlocked,
      this.#proceedAnyway
    ));
    this.#container.addChild(loadingScene);

    // this.#app.ticker.maxFPS = 60;
    this.#app.ticker.add(loadingScene.update, loadingScene);

    this.#initialized = true;
  }

  async start(): Promise<void> {
    if (this.mobileAccessBlocked) return;

    await document.fonts.load(`italic 100px ${MAIN_TITLE_FONT_FAMILY}`);
    const { MainScene } = await import("./mainScene");

    this.#container.removeChild(this.#currentScene);
    this.#app.ticker.remove(this.#currentScene.update, this.#currentScene);

    const mainScene = (this.#currentScene = new MainScene());
    this.#container.addChild(mainScene);

    this.#app.ticker.add(mainScene.update, mainScene);
  }

  setBackgroundColor(value: number | "default"): void {
    this.#app.renderer.background.color =
      value === "default" ? COLORS.background : value;
  }
}
