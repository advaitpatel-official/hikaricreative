export interface PillLayout {
  /** Canvas backing size in device pixels. */
  width: number;
  height: number;
  /** Each pill's left edge in device pixels; every pill shares pillWidth. */
  xs: number[];
  pillWidth: number;
  gap: number;
  radius: number;
}

/**
 * Lays the loading pills out on whole device pixels so every pill is drawn
 * with identical pixels, whatever the screen's scale or browser zoom.
 */
export function getPillLayout(
  dpr: number,
  bars = 20,
  cssPillWidth = 1.5,
  cssPillHeight = 16,
  cssGap = 2,
): PillLayout {
  const ratio = dpr > 0 && Number.isFinite(dpr) ? dpr : 1;
  const pillWidth = Math.max(1, Math.round(cssPillWidth * ratio));
  const gap = Math.max(1, Math.round(cssGap * ratio));
  const height = Math.max(pillWidth, Math.round(cssPillHeight * ratio));
  const xs = Array.from({ length: bars }, (_, i) => i * (pillWidth + gap));
  return {
    width: bars * pillWidth + (bars - 1) * gap,
    height,
    xs,
    pillWidth,
    gap,
    radius: pillWidth / 2,
  };
}
