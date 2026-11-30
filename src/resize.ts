import type { Game } from "./game";
import { DESIGN_HEIGHT, DESIGN_WIDTH } from "./shared/constants/canvas";

function init(game: Game) {
  function resize() {
    const scale =
      Math.max(
        window.innerWidth / DESIGN_WIDTH,
        window.innerHeight / DESIGN_HEIGHT
      ) * deviceToGamePixelRatio(game);

    game.container.scale.set(scale);

    game.container.x = (window.innerWidth - DESIGN_WIDTH * scale) / 2;
    game.container.y = (window.innerHeight - DESIGN_HEIGHT * scale) / 2;

    game.container.emit("resize");
  }

  window.addEventListener("resize", resize);
  resize();
}

export const deviceToGamePixelRatio = (game: Game) =>
  window.devicePixelRatio / game.app.renderer.resolution;

export default { init };
