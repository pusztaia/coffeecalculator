export const PX_PER_STEP = 8;

export function rulerValue(start: number, dx: number, step: number, max: number): number {
  const raw = start - Math.round(dx / PX_PER_STEP) * step;
  return parseFloat((Math.min(max, Math.max(0, Math.round(raw / step) * step))).toFixed(1));
}
