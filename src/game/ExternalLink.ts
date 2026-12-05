import { Sprite, Texture } from "pixi.js";
import { err } from "../shared/log";

export class ExternalLink extends Sprite {
  readonly #size: number;
  readonly #imageName: string;
  readonly #url: string;
  readonly #color: number | null;

  constructor(
    size: number,
    imageName: string,
    url: string,
    color: number | null = null
  ) {
    super(Texture.EMPTY);
    this.#size = size;
    this.#imageName = imageName;
    this.#url = url;
    this.#color = color;

    this.anchor.set(0.5);
    this.visible = false;
    this.eventMode = "static";
    this.cursor = "pointer";
    this.on("pointertap", () => {
      window.open(this.#url, "_blank", "noopener,noreferrer");
    });

    void this.#loadTexture();
  }

  async #loadTexture() {
    try {
      const image = new Image();
      image.src = `${import.meta.env.BASE_URL}${this.#imageName}`;
      await image.decode();

      const canvas = document.createElement("canvas");
      canvas.width = this.#size;
      canvas.height = this.#size;

      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not create a canvas context.");

      // circular clipping
      context.beginPath();
      context.arc(
        this.#size / 2,
        this.#size / 2,
        this.#size / 2,
        0,
        Math.PI * 2
      );
      context.clip();

      // cover the entire square canvas while preserving aspect ratio
      const scale = Math.max(
        this.#size / image.naturalWidth,
        this.#size / image.naturalHeight
      );

      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;

      context.drawImage(
        image,
        (this.#size - width) / 2,
        (this.#size - height) / 2,
        width,
        height
      );

      // tint
      if (this.#color !== null) {
        context.globalCompositeOperation = "source-in";
        context.fillStyle = `#${this.#color.toString(16).padStart(6, "0")}`;
        context.fillRect(0, 0, this.#size, this.#size);
      }

      this.texture = Texture.from(canvas);
      this.width = this.#size;
      this.height = this.#size;
      this.visible = true;
    } catch (error) {
      err(
        "[EXTERNAL_LINK:TEXTURE]",
        `Could not load ${this.#imageName}:`,
        error
      );
    }
  }
}
