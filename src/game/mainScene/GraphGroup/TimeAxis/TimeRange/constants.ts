import { INTERVAL_LEVELS } from "./format/constants";

export const SCROLL_STEP = 0.00001;
export const ZOOM_TOP_LIMIT = (INTERVAL_LEVELS.at(-2)?.maxSpan ?? 0) * 4;
export const ZOOM_BOTTOM_LIMIT = 5000;
