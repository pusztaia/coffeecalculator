// Stored value: positive = wall-clock start of a running timer, negative = elapsed seconds of a paused one.
export const restoreTimer = (raw: string | null, totalSec: number, now: number) => {
  const value = Number(raw) || 0;
  if (value < 0) return { start: 0, elapsed: Math.min(totalSec, -value) };
  const elapsed = value ? Math.floor((now - value) / 1000) : 0;
  // A short brew left running long past its end is abandoned; long steeps must still report as finished.
  if (!value || (totalSec < 3600 && elapsed > totalSec + 600)) return { start: 0, elapsed: 0 };
  return { start: value, elapsed: Math.min(totalSec, elapsed) };
};
