import React from 'react';
import { ArrowLeftRight, Play } from 'lucide-react';
import type { DisplayField, ThemeColor, VolumeUnit } from '../types/coffee';
import { TRANSLATIONS } from '../data/translations';

interface DigitalDisplayProps {
  coffeeValue: string;
  waterValue: string;
  ratio: number;
  activeField: DisplayField;
  onSelectField: (field: DisplayField) => void;
  onSwap: () => void;
  onStart: () => void;
  themeColor: ThemeColor;
  volumeUnit: VolumeUnit;
  lang: 'hu' | 'en';
}

export const DigitalDisplay: React.FC<DigitalDisplayProps> = ({
  coffeeValue,
  waterValue,
  ratio,
  activeField,
  onSelectField,
  onSwap,
  onStart,
  themeColor,
  volumeUnit,
  lang,
}) => {
  const t = TRANSLATIONS[lang];

  // Glow colors and text classes based on themeColor
  const getGlowStyles = () => {
    switch (themeColor) {
      case 'amber':
        return {
          glow: 'text-amber-400 [text-shadow:0_0_12px_rgba(245,158,11,0.55)]',
          dim: 'text-amber-950/40 dark:text-amber-500/20',
          borderActive: 'border-amber-500/60 ring-2 ring-amber-500/30 bg-amber-500/5',
          borderInactive: 'border-white/5 hover:border-white/15 bg-white/[0.03]',
          badge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
          accent: 'text-amber-400',
        };
      case 'emerald':
        return {
          glow: 'text-emerald-400 [text-shadow:0_0_12px_rgba(16,185,129,0.55)]',
          dim: 'text-emerald-950/40 dark:text-emerald-500/20',
          borderActive: 'border-emerald-500/60 ring-2 ring-emerald-500/30 bg-emerald-500/5',
          borderInactive: 'border-white/5 hover:border-white/15 bg-white/[0.03]',
          badge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
          accent: 'text-emerald-400',
        };
      case 'white':
      default:
        return {
          glow: 'text-zinc-100 [text-shadow:0_0_10px_rgba(255,255,255,0.45)]',
          dim: 'text-zinc-800/40 dark:text-zinc-600/20',
          borderActive: 'border-zinc-300/60 ring-2 ring-zinc-400/30 bg-zinc-500/5',
          borderInactive: 'border-white/5 hover:border-white/15 bg-white/[0.03]',
          badge: 'bg-zinc-700/40 text-zinc-200 border-zinc-600/40',
          accent: 'text-zinc-200',
        };
    }
  };

  const styles = getGlowStyles();

  // Format number display to ensure clean presentation
  const formatDisplay = (val: string) => {
    if (!val || val === '0') return '0';
    return val;
  };

  const heroTint = themeColor === 'amber' ? 'text-amber-500' : themeColor === 'emerald' ? 'text-emerald-500' : 'text-zinc-400';

  return (
    <div className={`hero w-full relative rounded-3xl p-3 sm:p-4 border ${heroTint}`}>
      {/* Scale header bar: TARE / LED dots / Status */}
      <div className="flex items-center justify-between pb-2 mb-2 text-xs tracking-widest text-zinc-500 font-mono">
        <span className="font-semibold text-zinc-300">1 : {ratio.toFixed(1)}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSwap}
            title={t.swap}
            aria-label={t.swap}
            className="flex items-center gap-1 px-3 min-h-11 rounded-full bg-white/10 border border-white/10 text-zinc-300 hover:text-white hover:border-zinc-500 transition-colors active:scale-95 text-xs focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            <span className="font-medium">{t.swap}</span>
          </button>
          <button
            type="button"
            onClick={onStart}
            disabled={!(parseFloat(coffeeValue) > 0)}
            aria-label={t.startTimer}
            className="cta flex items-center gap-1 px-3 min-h-11 rounded-full font-bold active:scale-95 disabled:opacity-40 focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            <span>{lang === 'hu' ? 'Indítás' : 'Start'}</span>
          </button>
        </div>
      </div>

      {/* Main dual-readout display grid */}
      <div className="grid grid-cols-2 gap-2 sm:gap-3">
        {/* COFFEE FIELD */}
        <button
          type="button"
          onClick={() => onSelectField('coffee')}
          aria-pressed={activeField === 'coffee'}
          aria-label={`${t.coffee}: ${formatDisplay(coffeeValue)} g`}
          className={`flex flex-col text-left p-3 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none ${
            activeField === 'coffee' ? styles.borderActive : styles.borderInactive
          }`}
        >
          {/* Active indicator dot */}
          {activeField === 'coffee' && (
            <div className="absolute top-2 right-2 flex items-center gap-1">
              <span className={`text-xs font-mono uppercase px-1.5 py-0.5 rounded font-semibold tracking-wider ${styles.badge}`}>
                {lang === 'hu' ? 'Bevitel' : 'Input'}
              </span>
            </div>
          )}

          <div className="text-xs font-mono font-medium tracking-widest text-zinc-400 mb-1 flex items-center justify-between">
            <span>{t.coffee}</span>
          </div>

          <div className="mt-1 flex items-baseline justify-end overflow-hidden font-mono">
            <span
              className={`text-5xl font-bold tracking-tighter transition-all duration-150 tabular-nums ${
                activeField === 'coffee' ? styles.glow : 'text-zinc-300 group-hover:text-zinc-100'
              }`}
            >
              {formatDisplay(coffeeValue)}
            </span>
            <span className="ml-1 text-sm sm:text-base font-normal text-zinc-500">
              g
            </span>
          </div>
        </button>

        {/* WATER FIELD */}
        <button
          type="button"
          onClick={() => onSelectField('water')}
          aria-pressed={activeField === 'water'}
          aria-label={`${t.water}: ${formatDisplay(waterValue)} ${volumeUnit}`}
          className={`flex flex-col text-left p-3 rounded-2xl border transition-all duration-200 cursor-pointer relative overflow-hidden group focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none ${
            activeField === 'water' ? styles.borderActive : styles.borderInactive
          }`}
        >
          {/* Active indicator dot */}
          {activeField === 'water' && (
            <div className="absolute top-2 right-2 flex items-center gap-1">
              <span className={`text-xs font-mono uppercase px-1.5 py-0.5 rounded font-semibold tracking-wider ${styles.badge}`}>
                {lang === 'hu' ? 'Bevitel' : 'Input'}
              </span>
            </div>
          )}

          <div className="text-xs font-mono font-medium tracking-widest text-zinc-400 mb-1 flex items-center justify-between">
            <span>{t.water}</span>
          </div>

          <div className="mt-1 flex items-baseline justify-end overflow-hidden font-mono">
            <span
              className={`text-5xl font-bold tracking-tighter transition-all duration-150 tabular-nums ${
                activeField === 'water' ? styles.glow : 'text-zinc-300 group-hover:text-zinc-100'
              }`}
            >
              {formatDisplay(waterValue)}
            </span>
            <span className="ml-1 text-sm sm:text-base font-normal text-zinc-500">
              {volumeUnit}
            </span>
          </div>
        </button>
      </div>
    </div>
  );
};
