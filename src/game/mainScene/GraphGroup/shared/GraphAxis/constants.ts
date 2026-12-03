import {
  DESIGN_HEIGHT,
  DESIGN_WIDTH,
} from "../../../../../shared/constants/canvas";
import { COLORS } from "../../../../../shared/constants/colors";
import {
  INTERVAL_DENSITY_MULTIPLIER,
  INTERVAL_DENSITY_MULTIPLIER_AT_DESIGN_WIDTH,
} from "../../TimeAxis/TimeRange/format/constants";

const GRAPH_AXIS_RANGE_SCALE =
  INTERVAL_DENSITY_MULTIPLIER / INTERVAL_DENSITY_MULTIPLIER_AT_DESIGN_WIDTH;

export const GRAPH_AXIS_HORIZONTAL_RANGE =
  DESIGN_WIDTH * GRAPH_AXIS_RANGE_SCALE;
export const GRAPH_AXIS_VERTICAL_RANGE = DESIGN_HEIGHT * GRAPH_AXIS_RANGE_SCALE;

export const GRAPH_AXIS_LINE_WIDTH = 2;
export const GRAPH_AXIS_LABEL_PADDING = 4;
export const GRAPH_AXIS_LABEL_FONTSIZE = 24;

export const GRAPH_AXIS_LINE_COLOR = COLORS.accent;
export const GRAPH_AXIS_TEXT_COLOR = COLORS.foreground;
export const GRAPH_AXIS_TEXTBOX_COLOR = COLORS.secondary;

export const SCROLL_MULTIPLIER_RETENTION_RATIO = 0.75;
export const SCROLL_DISTANCE_TO_TIME_RATIO = 1.5;
