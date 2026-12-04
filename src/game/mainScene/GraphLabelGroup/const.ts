import { COLORS } from "../../../shared/constants/colors";
import { SPINNER_WIDTH } from "../../loadingScene/const";
import { PANEL_PADDING } from "../const";

export const GRAPH_LABEL_COUNT_TEXT = "C O U N T";
export const GRAPH_LABEL_TIME_TEXT = "T I M E";
export const GRAPH_LABEL_TEXT_COLOR = COLORS.dark;

export const COUNT_DETAIL_DEFAULT_TEXT = "Loading...";
export const COUNT_LOADING_SPINNER_SIZE = SPINNER_WIDTH;
export const COUNT_LOADING_SPINNER_GAP = 8;
export const TIME_DETAIL_DEFAULT_TEXT = "Details...";

export const DETAIL_GROUP_GAP = PANEL_PADDING * 0.5;

export const DETAIL_BOX_WIDTH = 4;
export const DETAIL_BOX_HEIGHT = PANEL_PADDING * 0.7;
export const DETAIL_BOX_PAD = PANEL_PADDING * 0.4;

export const DETAIL_BOX_ANIMATION_MS = 200;
export const DETAIL_WIDTH_ANIMATE_THRESHOLD = DETAIL_BOX_WIDTH * 2;
