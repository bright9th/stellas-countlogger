import { Sprite, Texture } from "pixi.js";
import { err } from "../shared/log";
import { REPOSITORY_URL } from "../shared/constants/link";

export class GitHubLink extends Sprite {
  readonly #size: number;
  readonly #color: number;

  constructor(size: number, color: number) {
    super(Texture.EMPTY);
    this.#size = size;
    this.#color = color;

    this.anchor.set(0.5);
    this.visible = false;
    this.eventMode = "static";
    this.cursor = "pointer";
    this.on("pointertap", () => {
      window.open(REPOSITORY_URL, "_blank", "noopener,noreferrer");
    });

    void this.#loadTexture();
  }

  async #loadTexture() {
    try {
      const image = new Image();
      image.src = `${import.meta.env.BASE_URL}github-logo.png`;
      await image.decode();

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
      this.width = this.#size;
      this.height = this.#size;
      this.visible = true;
    } catch (error) {
      err("[GITHUB_LINK:TEXTURE]", "Could not load GitHub logo:", error);
    }
  }
}
