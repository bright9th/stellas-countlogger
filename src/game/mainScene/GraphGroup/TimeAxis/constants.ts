import { DESIGN_WIDTH } from "../../../../shared/constants/canvas";
import { COLORS } from "../../../../shared/constants/colors";
import {
  INTERVAL_DENSITY_MULTIPLIER,
  INTERVAL_DENSITY_MULTIPLIER_AT_DESIGN_WIDTH,
} from "./TimeRange/format/constants";

export const TIME_AXIS_FULL_X_RANGE =
  DESIGN_WIDTH *
  (INTERVAL_DENSITY_MULTIPLIER / INTERVAL_DENSITY_MULTIPLIER_AT_DESIGN_WIDTH);

export const TIME_AXIS_LINE_STROKE_WIDTH = 2;
export const TIME_AXIS_LABEL_PADDING = 4;
export const TIME_AXIS_LABEL_FONTSIZE = 24;

export const TIME_AXIS_LINE_COLOR = COLORS.accent;
export const TIME_AXIS_TEXT_COLOR = COLORS.foreground;
export const TIME_AXIS_TEXTBOX_COLOR = COLORS.secondary;

export const SCROLL_MULTIPLIER_RETENTION_RATIO = 0.75;
export const SCROLL_DISTANCE_TO_TIME_RATIO = 1.5;
