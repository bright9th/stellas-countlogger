type NavigatorWithMobileHint = Navigator & {
  userAgentData?: {
    mobile?: boolean;
  };
};

export function isMobileDevice(): boolean {
  const navigatorWithHint = navigator as NavigatorWithMobileHint;
  const mobileUserAgent =
    /Android|iPhone|iPad|iPod|Mobile|Windows Phone|BlackBerry|IEMobile|Opera Mini|webOS/i.test(
      navigator.userAgent
    );
  const coarseTouchDevice =
    navigator.maxTouchPoints > 0 &&
    window.matchMedia("(pointer: coarse)").matches;

  return (
    navigatorWithHint.userAgentData?.mobile === true ||
    mobileUserAgent ||
    coarseTouchDevice
  );
}
