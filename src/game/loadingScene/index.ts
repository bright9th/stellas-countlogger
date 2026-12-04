import { Container, Graphics, Rectangle, Text, Ticker } from "pixi.js";
import { COLORS } from "../../shared/constants/colors";
import { CContainer } from "../../shared/components/pixijs/Container";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "../../shared/constants/canvas";
import { ExternalLink } from "../ExternalLink";
import {
  PROCEED_BUTTON_HEIGHT,
  PROCEED_BUTTON_WIDTH,
  SPINNER_WIDTH,
} from "./const";
import { PANEL_PADDING } from "../mainScene/const";
import {
  OFFICIAL_DISCORD_SERVER_URL,
  REPOSITORY_URL,
} from "../../shared/constants/link";

export class LoadingScene extends CContainer {
  #spinner: Graphics;
  #warningText: Text | null = null;
  #proceedButton: Container | null = null;
  readonly #githubLink = new ExternalLink(
    PANEL_PADDING * 0.8,
    "github-logo.png",
    REPOSITORY_URL,
    COLORS.foreground
  );
  readonly #discordLink = new ExternalLink(
    PANEL_PADDING * 0.8,
    "discord-logo.jpg",
    OFFICIAL_DISCORD_SERVER_URL
  );
  mobileAccessBlocked: boolean;
  readonly #onProceedAnyway: () => void;

  constructor(mobileAccessBlocked: boolean, onProceedAnyway: () => void) {
    super();
    this.mobileAccessBlocked = mobileAccessBlocked;
    this.#onProceedAnyway = onProceedAnyway;

    if (this.mobileAccessBlocked) {
      this.#spinner = new Graphics()
        .moveTo(-SPINNER_WIDTH / 2, -SPINNER_WIDTH / 2)
        .lineTo(SPINNER_WIDTH / 2, SPINNER_WIDTH / 2)
        .moveTo(SPINNER_WIDTH / 2, -SPINNER_WIDTH / 2)
        .lineTo(-SPINNER_WIDTH / 2, SPINNER_WIDTH / 2)
        .stroke({ color: COLORS.foreground, width: 8 });
      this.#warningText = new Text({
        text: "Mobile performance isn't optimized yet and the dev is lazy to do so.\nFor the best experience, please use a PC.",
        style: {
          fontFamily: "sans-serif",
          fontWeight: "bold",
          fontSize: 24,
          lineHeight: 30,
          fill: COLORS.foreground,
          align: "center",
          wordWrap: true,
        },
      });
      this.#warningText.anchor.set(0.5);
      this.#proceedButton = this.#createProceedButton();
    } else {
      this.#spinner = new Graphics()
        .rect(
          -SPINNER_WIDTH / 2,
          -SPINNER_WIDTH / 2,
          SPINNER_WIDTH,
          SPINNER_WIDTH
        )
        .fill(COLORS.foreground);
    }

    this.addChild(this.#spinner);
    if (this.#warningText) this.addChild(this.#warningText);
    if (this.#proceedButton) this.addChild(this.#proceedButton);
    this.addChild(this.#githubLink, this.#discordLink);
    this.#layout();
    this.on("added", this.#addResizeListener);
    this.on("removed", this.#removeResizeListener);
  }

  protected onUpdate(ticker: Ticker): void {
    if (this.mobileAccessBlocked) return;
    this.#spinner.position.set(DESIGN_WIDTH / 2, DESIGN_HEIGHT / 2);
    this.#spinner.rotation += 0.02 * ticker.deltaTime;
  }

  #createProceedButton() {
    const button = new Container();
    const background = new Graphics()
      .roundRect(
        -PROCEED_BUTTON_WIDTH / 2,
        -PROCEED_BUTTON_HEIGHT / 2,
        PROCEED_BUTTON_WIDTH,
        PROCEED_BUTTON_HEIGHT,
        10
      )
      .fill(COLORS.secondary)
      .stroke({ color: COLORS.dark, width: 4 });
    const text = new Text({
      text: "Proceed anyway",
      style: {
        fontFamily: "sans-serif",
        fontWeight: "bold",
        fontSize: 24,
        fill: COLORS.foreground,
        align: "center",
      },
    });

    button.eventMode = "static";
    button.cursor = "pointer";
    button.hitArea = new Rectangle(
      -PROCEED_BUTTON_WIDTH / 2,
      -PROCEED_BUTTON_HEIGHT / 2,
      PROCEED_BUTTON_WIDTH,
      PROCEED_BUTTON_HEIGHT
    );
    text.anchor.set(0.5);
    button.addChild(background, text);
    button.on("pointertap", this.#proceedAnyway);
    return button;
  }

  #proceedAnyway = () => {
    if (!this.mobileAccessBlocked || !this.#proceedButton) return;
    this.mobileAccessBlocked = false;
    this.#proceedButton.eventMode = "none";
    this.#proceedButton.visible = false;
    this.#warningText!.visible = false;
    this.#spinner
      .clear()
      .rect(
        -SPINNER_WIDTH / 2,
        -SPINNER_WIDTH / 2,
        SPINNER_WIDTH,
        SPINNER_WIDTH
      )
      .fill(COLORS.foreground);
    this.#onProceedAnyway();
  };

  #addResizeListener = () => {
    window.addEventListener("resize", this.#layout);
  };

  #removeResizeListener = () => {
    window.removeEventListener("resize", this.#layout);
  };

  #layout = () => {
    const scale = Math.max(
      window.innerWidth / DESIGN_WIDTH,
      window.innerHeight / DESIGN_HEIGHT
    );
    const visibleWidth = window.innerWidth / scale;
    const visibleHeight = window.innerHeight / scale;
    const visibleLeft = (DESIGN_WIDTH - visibleWidth) / 2;
    const visibleTop = (DESIGN_HEIGHT - visibleHeight) / 2;
    const githubSize = PANEL_PADDING * 0.8;
    this.#githubLink.position.set(
      visibleLeft + githubSize / 2 + 8,
      visibleTop + githubSize / 2 + 8
    );
    this.#discordLink.position.set(
      visibleLeft + githubSize * 1.5 + 16,
      visibleTop + githubSize / 2 + 8
    );

    if (!this.#warningText) return;
    this.#warningText.style.wordWrapWidth = Math.max(
      1,
      Math.min(DESIGN_WIDTH - 48, visibleWidth - 48)
    );
    this.#spinner.position.set(
      DESIGN_WIDTH / 2,
      DESIGN_HEIGHT / 2 - SPINNER_WIDTH
    );
    this.#warningText.position.set(
      DESIGN_WIDTH / 2,
      DESIGN_HEIGHT / 2 + SPINNER_WIDTH / 2
    );
    this.#proceedButton?.position.set(
      DESIGN_WIDTH / 2,
      Math.min(
        DESIGN_HEIGHT / 2 + visibleHeight / 2 - PROCEED_BUTTON_HEIGHT / 2 - 24,
        this.#warningText.position.y +
          this.#warningText.height / 2 +
          24 +
          PROCEED_BUTTON_HEIGHT / 2
      )
    );
  };
}
