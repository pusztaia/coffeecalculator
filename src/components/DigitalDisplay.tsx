import React from 'react';
import { Keyboard, Minus, Plus } from 'lucide-react';
import { Ruler } from './Ruler';
import type { DisplayField, ThemeColor } from '../types/coffee';
import { TRANSLATIONS } from '../data/translations';

interface DigitalDisplayProps {
  coffeeValue: string;
  waterValue: string;
  ratio: number;
  activeField: DisplayField;
  onSelectField: (field: DisplayField) => void;
  onOpenKeypad: () => void;
  onNudgeRatio: (delta: number) => void;
  onScrub: (value: number) => void;
  themeColor: ThemeColor;
  lang: 'hu' | 'en';
}

export const DigitalDisplay: React.FC<DigitalDisplayProps> = ({
  coffeeValue,
  waterValue,
  ratio,
  activeField,
  onSelectField,
  onOpenKeypad,
  onNudgeRatio,
  onScrub,
  themeColor,
  lang,
}) => {
  const t = TRANSLATIONS[lang];

  // Glow colors and text classes based on themeColor
  const getGlowStyles = () => {
    switch (themeColor) {
      case 'amber':
        return {
          glow: 'text-amber-400 [text-shadow:0_0_12px_rgba(245,158,11,0.55)]',
          borderActive: 'border-amber-500/60 ring-2 ring-amber-500/30 bg-amber-500/5',
          borderInactive: 'border-white/5 hover:border-white/15 bg-white/[0.03]',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
        };
      case 'emerald':
        return {
          glow: 'text-emerald-400 [text-shadow:0_0_12px_rgba(16,185,129,0.55)]',
          borderActive: 'border-emerald-500/60 ring-2 ring-emerald-500/30 bg-emerald-500/5',
          borderInactive: 'border-white/5 hover:border-white/15 bg-white/[0.03]',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
        };
      case 'white':
      default:
        return {
          glow: 'text-zinc-100 [text-shadow:0_0_10px_rgba(255,255,255,0.45)]',
          borderActive: 'border-zinc-300/60 ring-2 ring-zinc-400/30 bg-zinc-500/5',
          borderInactive: 'border-white/5 hover:border-white/15 bg-white/[0.03]',
          badge: 'bg-zinc-700/40 text-zinc-200 border-zinc-600/40',
        };
    }
  };

  const styles = getGlowStyles();

  // Format number display to ensure clean presentation
  const formatDisplay = (val: string) => {
    if (!val || val === '0') return '0';
    return val;
  };

  const nudge = 'min-h-11 min-w-14 flex items-center justify-center rounded-full bg-white/10 border border-white/10 text-zinc-200 cursor-pointer active:scale-95 transition-transform';

  const press = (field: DisplayField) => (activeField === field ? onOpenKeypad() : onSelectField(field));

  const readout = (val: string, active: boolean) => (
    <div className="mt-1 flex items-baseline justify-end overflow-hidden tabular-nums">
      <span
        key={val}
        className={`roll font-bold tracking-tighter tabular-nums ${val.length > 3 ? 'text-5xl' : 'text-6xl'} ${active ? styles.glow : 'text-zinc-300'}`}
      >
        {formatDisplay(val)}
      </span>
      <span className="ml-1 text-sm font-normal text-zinc-500">g</span>
    </div>
  );

  const badge = (
    <span className={`absolute top-2 right-2 rounded px-1.5 py-1 ${styles.badge}`}>
      <Keyboard className="w-4 h-4" aria-hidden="true" />
    </span>
  );

  const heroTint = themeColor === 'amber' ? 'text-amber-500' : themeColor === 'emerald' ? 'text-emerald-500' : 'text-zinc-400';

  return (
    <div className={`hero w-full relative rounded-3xl p-3 sm:p-4 border ${heroTint}`}>
      <div className="flex items-center justify-between gap-2 pb-2 tabular-nums">
        <button type="button" onClick={() => onNudgeRatio(-0.5)} aria-label={lang === 'hu' ? 'Arány csökkentése (erősebb)' : 'Nudge ratio down (stronger)'} className={nudge}>
          <Minus className="w-4 h-4" />
        </button>
        <span className="text-sm tracking-widest text-zinc-500 uppercase">
          {t.ratio} <span className="ml-1 text-lg font-bold text-zinc-100">1:{ratio.toFixed(1)}</span>
        </span>
        <button type="button" onClick={() => onNudgeRatio(0.5)} aria-label={lang === 'hu' ? 'Arány növelése (lágyabb)' : 'Nudge ratio up (milder)'} className={nudge}>
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Main dual-readout display grid */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(7.5rem,1fr))] gap-2 sm:gap-3">
        {/* COFFEE FIELD */}
        <button
          type="button"
          onClick={() => press('coffee')}
          aria-pressed={activeField === 'coffee'}
          aria-label={`${t.coffee}: ${formatDisplay(coffeeValue)} g`}
          className={`flex flex-col text-left p-3 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none ${
            activeField === 'coffee' ? styles.borderActive : styles.borderInactive
          }`}
        >
          {activeField === 'coffee' && badge}

          <div className="text-xs tabular-nums font-medium tracking-widest text-zinc-400 mb-1 flex items-center justify-between">
            <span>{t.coffee}</span>
          </div>

          {readout(coffeeValue, activeField === 'coffee')}
        </button>

        {/* WATER FIELD */}
        <button
          type="button"
          onClick={() => press('water')}
          aria-pressed={activeField === 'water'}
          aria-label={`${t.water}: ${formatDisplay(waterValue)} g`}
          className={`flex flex-col text-left p-3 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none ${
            activeField === 'water' ? styles.borderActive : styles.borderInactive
          }`}
        >
          {activeField === 'water' && badge}

          <div className="text-xs tabular-nums font-medium tracking-widest text-zinc-400 mb-1 flex items-center justify-between">
            <span>{t.water}</span>
          </div>

          {readout(waterValue, activeField === 'water')}
        </button>
      </div>

      <div className="mt-2 text-zinc-300">
        <Ruler
          label={activeField === 'coffee' ? t.coffee : t.water}
          value={parseFloat(activeField === 'coffee' ? coffeeValue : waterValue) || 0}
          step={activeField === 'coffee' ? 0.5 : 5}
          max={activeField === 'coffee' ? 500 : 5000}
          onChange={onScrub}
        />
      </div>
    </div>
  );
};
