import React from 'react';
import { MOKA_POT_SIZES } from '../data/brewers';
import type { MokaPotSize, ThemeColor } from '../types/coffee';
import { TRANSLATIONS } from '../data/translations';
import { Flame, Droplet, Coffee } from 'lucide-react';

const CoffeeBean = ({ className }: { className: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className={className} aria-hidden="true">
    <g transform="rotate(40 12 12)">
      <ellipse cx="12" cy="12" rx="7" ry="10" />
      <path d="M12 2c-3 3.5-3 6.5 0 10s3 6.5 0 10" />
    </g>
  </svg>
);

interface MokaPotCupSelectorProps {
  selectedCups: number;
  onSelectSize: (size: MokaPotSize) => void;
  themeColor: ThemeColor;
  lang: 'hu' | 'en';
}

export const MokaPotCupSelector: React.FC<MokaPotCupSelectorProps> = ({
  selectedCups,
  onSelectSize,
  themeColor,
  lang,
}) => {
  const t = TRANSLATIONS[lang];

  const currentSize = MOKA_POT_SIZES.find((s) => s.cups === selectedCups) || MOKA_POT_SIZES[2];

  const getActiveTabClass = () => {
    switch (themeColor) {
      case 'amber':
        return 'bg-amber-500 text-zinc-950 font-bold shadow-lg shadow-amber-500/20';
      case 'emerald':
        return 'bg-emerald-500 text-zinc-950 font-bold shadow-lg shadow-emerald-500/20';
      case 'white':
      default:
        return 'bg-zinc-900 text-white font-bold shadow-md dark:bg-zinc-100 dark:text-zinc-950 dark:shadow-lg dark:shadow-white/10';
    }
  };

  const cardBg = 'bg-white border-zinc-200 text-zinc-900 shadow-sm dark:bg-zinc-950/70 dark:border-zinc-800/80 dark:text-zinc-100 dark:shadow-none';
  const inactiveBtn = 'bg-white text-zinc-600 hover:text-zinc-900 border-zinc-200 hover:border-zinc-300 dark:bg-zinc-900/90 dark:text-zinc-400 dark:hover:text-zinc-200 dark:border-zinc-800 dark:hover:border-zinc-700';
  const specsBoxBg = 'bg-zinc-50 border-zinc-200 dark:bg-zinc-900/60 dark:border-zinc-800/60';

  return (
    <div className={`card w-full rounded-3xl border @container p-3.5 flex flex-col gap-3 transition-colors duration-200 ${cardBg}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs tabular-nums font-medium text-zinc-700 dark:text-zinc-300">
          <Flame className="w-4 h-4 text-amber-500" />
          <span>{t.cupSize} (Bialetti)</span>
        </div>
        <span className="text-xs tabular-nums text-zinc-500">
          {currentSize.cups} {t.cups} (~1:{Math.round(currentSize.waterMl / currentSize.coffeeGrams)})
        </span>
      </div>

      {/* Quick Cup size selector chips */}
      <div className="grid grid-cols-3 @[19rem]:grid-cols-6 gap-1.5">
        {MOKA_POT_SIZES.map((size) => {
          const isSelected = size.cups === selectedCups;
          return (
            <button
              key={size.cups}
              type="button"
              onClick={() => onSelectSize(size)}
              aria-label={`${size.cups} ${t.cups}`}
              aria-pressed={isSelected}
              className={`min-h-11 rounded-xl text-center tabular-nums text-xs transition-all active:scale-95 cursor-pointer border ${
                isSelected ? `${getActiveTabClass()} border-transparent` : inactiveBtn
              }`}
            >
              <span className="block text-sm font-bold">{size.cups}</span>
            </button>
          );
        })}
      </div>

      {/* Physical Capacity specs box */}
      <div className={`grid grid-cols-3 gap-2 p-2.5 rounded-xl border text-center tabular-nums ${specsBoxBg}`}>
        <div className="flex flex-col items-center">
          <span className="text-xs flex flex-col items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <CoffeeBean className="w-5 h-5 text-amber-500" />
            {t.coffee}
          </span>
          <span className="text-sm font-bold mt-0.5 text-zinc-900 dark:text-zinc-200">
            {currentSize.coffeeGrams}g
          </span>
        </div>

        <div className="flex flex-col items-center border-x border-zinc-200 dark:border-zinc-800/80">
          <span className="text-xs flex flex-col items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <Droplet className="w-5 h-5 text-blue-500" />
            {t.boilerWater}
          </span>
          <span className="text-sm font-bold mt-0.5 text-zinc-900 dark:text-zinc-200">
            {currentSize.waterMl}ml
          </span>
          <span className="text-xs text-zinc-500 dark:text-zinc-400">{lang === 'hu' ? 'szelep alá' : 'below valve'}</span>
        </div>

        <div className="flex flex-col items-center">
          <span className="text-xs flex flex-col items-center gap-1 text-zinc-500 dark:text-zinc-400">
            <Coffee className="w-5 h-5 text-emerald-500" />
            {t.expectedYield}
          </span>
          <span className="text-sm font-bold mt-0.5 text-zinc-900 dark:text-zinc-200">
            ~{currentSize.yieldMl}ml
          </span>
        </div>
      </div>
    </div>
  );
};
