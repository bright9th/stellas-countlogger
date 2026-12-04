export const PANEL_PADDING = 60; // px
export const MOBILE_BREAKPOINT = 768; // px
export const RESET_BUTTON_RIGHT_PADDING = 24; // px

export function getPanelHorizontalPadding(): number {
  return window.innerWidth <= MOBILE_BREAKPOINT ? 0 : PANEL_PADDING;
}
