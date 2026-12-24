import { useRef } from 'react';
import { PX_PER_STEP, rulerValue } from '../utils/ruler';

interface RulerProps {
  label: string;
  value: number;
  step: number;
  max: number;
  onChange: (value: number) => void;
}

export const Ruler = ({ label, value, step, max, onChange }: RulerProps) => {
  const drag = useRef<{ x: number; y: number; start: number; last: number } | null>(null);

  const set = (next: number) => {
    navigator.vibrate?.(4);
    onChange(next);
  };

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className="ruler relative h-12 rounded-2xl cursor-ew-resize select-none"
      style={{ backgroundPositionX: `calc(50% - ${(value / step) * PX_PER_STEP}px)` }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        drag.current = { x: e.clientX, y: e.clientY, start: value, last: value };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d) return;
        const turned = matchMedia('(orientation: landscape) and (max-height: 500px)').matches ? document.documentElement.dataset.angle : '';
        const dx = turned === '90' ? d.y - e.clientY : turned === '270' ? e.clientY - d.y : e.clientX - d.x;
        const next = rulerValue(d.start, dx, step, max);
        if (next !== d.last) {
          d.last = next;
          set(next);
        }
      }}
      onPointerUp={() => (drag.current = null)}
      onPointerCancel={() => (drag.current = null)}
      onKeyDown={(e) => {
        const dir = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        set(rulerValue(value, -dir * PX_PER_STEP, step, max));
      }}
    >
      <span aria-hidden="true" className="absolute left-1/2 top-1.5 bottom-1.5 w-0.5 -translate-x-1/2 rounded-full bg-current" />
    </div>
  );
};
