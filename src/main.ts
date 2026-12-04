import "./style/index.css";
import { Game } from "./game";
import resize from "./resize";

const game = new Game();
await game.init();
document.body.appendChild(game.app.canvas);
resize.init(game);

await game.waitForMobileProceed();
const [{ default: globals }, { initDevtools }] = await Promise.all([
  import("./shared/components/globals"),
  import("@pixi/devtools"),
]);
void initDevtools({ app: game.app });
await globals.init();
globalThis.App.game = game;
await game.start();
