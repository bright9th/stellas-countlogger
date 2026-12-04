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

      if (this.#color === null) {
        this.texture = Texture.from(image);
      } else {
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not create a canvas context.");

        context.drawImage(image, 0, 0);
        context.globalCompositeOperation = "source-in";
        context.fillStyle = `#${this.#color.toString(16).padStart(6, "0")}`;
        context.fillRect(0, 0, canvas.width, canvas.height);

        this.texture = Texture.from(canvas);
      }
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
