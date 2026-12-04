import { COLORS } from "../../shared/constants/colors";

export const PANEL_PADDING = 60; // px
export const MOBILE_BREAKPOINT = 768; // px
export const RESET_BUTTON_RIGHT_PADDING = 24; // px

export const MAIN_TITLE_Y = PANEL_PADDING / 2;
export const MAIN_TITLE_TEXT = "StellaSora #counting";
export const MAIN_TITLE_SHORT_TEXT = "SS #count";
export const MAIN_TITLE_WIDTH_PADDING = PANEL_PADDING * 4;
export const MAIN_TITLE_FONT_FAMILY = "Krunch";
export const MAIN_TITLE_COLOR = COLORS.dark;

export function getPanelHorizontalPadding(): number {
  return window.innerWidth <= MOBILE_BREAKPOINT ? 0 : PANEL_PADDING;
}
