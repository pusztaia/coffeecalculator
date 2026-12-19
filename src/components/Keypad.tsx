import React from 'react';
import { Delete, RotateCcw, ArrowLeftRight, Plus, Minus } from 'lucide-react';
import type { ThemeColor } from '../types/coffee';
import { sounds } from '../utils/audio';
import { TRANSLATIONS } from '../data/translations';

interface KeypadProps {
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onBackspace: () => void;
  onClear: () => void;
  onSwap: () => void;
  onNudgeRatio: (delta: number) => void;
  themeColor: ThemeColor;
  ratio: number;
  lang: 'hu' | 'en';
}

export const Keypad: React.FC<KeypadProps> = ({
  onDigit,
  onDecimal,
  onBackspace,
  onClear,
  onSwap,
  onNudgeRatio,
  themeColor,
  ratio,
  lang,
}) => {
  const tr = (hu: string, en: string) => (lang === 'hu' ? hu : en);

  const handleKey = (action: () => void) => {
    sounds.playKeyClick();
    action();
  };

  const getAccentKeyClass = () => {
    switch (themeColor) {
      case 'amber':
        return 'text-amber-800 border-amber-500/40 bg-amber-50 dark:bg-transparent hover:bg-amber-100/80 active:bg-amber-200 dark:text-amber-400 dark:border-amber-500/30 dark:hover:bg-amber-500/10 dark:active:bg-amber-500/20';
      case 'emerald':
        return 'text-emerald-800 border-emerald-500/40 bg-emerald-50 dark:bg-transparent hover:bg-emerald-100/80 active:bg-emerald-200 dark:text-emerald-400 dark:border-emerald-500/30 dark:hover:bg-emerald-500/10 dark:active:bg-emerald-500/20';
      case 'white':
      default:
        return 'text-zinc-900 border-zinc-400 bg-zinc-200 dark:bg-transparent hover:bg-zinc-300 active:bg-zinc-400 dark:text-zinc-100 dark:border-zinc-500/40 dark:hover:bg-zinc-700/30 dark:active:bg-zinc-700/50';
    }
  };

  const accentClass = getAccentKeyClass();

  // Primary circular key styling
  const numKeyClass = 'card h-14 sm:h-16 w-full rounded-2xl bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200/90 tabular-nums text-2xl sm:text-3xl font-semibold shadow-sm active:scale-95 active:bg-zinc-100 transition-all flex items-center justify-center select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none dark:bg-zinc-900/90 dark:hover:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-800/80 dark:hover:border-zinc-700 dark:shadow-md dark:active:bg-zinc-700';

  // Function / utility key styling
  const funcKeyClass = 'card h-14 sm:h-16 w-full rounded-2xl bg-zinc-100/90 hover:bg-zinc-200/80 border border-zinc-200 text-zinc-600 hover:text-zinc-900 tabular-nums text-lg font-medium shadow-sm active:scale-95 transition-all flex items-center justify-center select-none cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-400 focus-visible:outline-none dark:bg-zinc-950/80 dark:hover:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200 dark:shadow-none';

  const nudgeBarClass = 'bg-white border-zinc-200 text-zinc-600 shadow-sm dark:bg-zinc-950/70 dark:border-zinc-800/70 dark:text-zinc-400 dark:shadow-none';

  const nudgeBtnClass = 'bg-zinc-100 hover:bg-zinc-200 border-zinc-200 text-zinc-800 dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-300';

  return (
    <div className="w-full max-w-md lg:max-w-none mx-auto flex flex-col gap-2.5">
      {/* Ratio quick-nudge bar right above keypad */}
      <div className={`card flex items-center justify-between px-1.5 py-1 rounded-2xl border text-xs tabular-nums ${nudgeBarClass}`}>
        <span className="pl-2 text-xs">
          <span className="uppercase">{TRANSLATIONS[lang].ratio}</span> 1:<span className="font-bold text-zinc-900 dark:text-zinc-100">{ratio.toFixed(1)}</span>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleKey(() => onNudgeRatio(-0.5))}
            className={`flex items-center justify-center gap-0.5 min-h-11 min-w-16 rounded-lg border active:scale-95 transition-all ${nudgeBtnClass}`}
            title={tr('Arány csökkentése (erősebb)', 'Nudge ratio down (stronger)')}
            aria-label={tr('Arány csökkentése (erősebb)', 'Nudge ratio down (stronger)')}
          >
            <Minus className="w-3.5 h-3.5" />
            <span>0.5</span>
          </button>
          <button
            type="button"
            onClick={() => handleKey(() => onNudgeRatio(0.5))}
            className={`flex items-center justify-center gap-0.5 min-h-11 min-w-16 rounded-lg border active:scale-95 transition-all ${nudgeBtnClass}`}
            title={tr('Arány növelése (lágyabb)', 'Nudge ratio up (milder)')}
            aria-label={tr('Arány növelése (lágyabb)', 'Nudge ratio up (milder)')}
          >
            <Plus className="w-3.5 h-3.5" />
            <span>0.5</span>
          </button>
        </div>
      </div>

      {/* Main numpad grid (4 rows x 3 columns + side/top utilities) */}
      <div className="grid grid-cols-4 gap-2 sm:gap-2.5">
        {/* Row 1 */}
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('1'))}
          className={numKeyClass}
        >
          1
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('2'))}
          className={numKeyClass}
        >
          2
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('3'))}
          className={numKeyClass}
        >
          3
        </button>
        <button
          type="button"
          onClick={() => handleKey(onClear)}
          className={`${funcKeyClass} ${accentClass}`}
          title={tr('Minden törlése', 'All Clear')}
          aria-label={tr('Minden törlése', 'All Clear')}
        >
          <span className="font-bold tracking-wider">AC</span>
        </button>

        {/* Row 2 */}
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('4'))}
          className={numKeyClass}
        >
          4
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('5'))}
          className={numKeyClass}
        >
          5
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('6'))}
          className={numKeyClass}
        >
          6
        </button>
        <button
          type="button"
          onClick={() => handleKey(onBackspace)}
          className={funcKeyClass}
          title={tr('Utolsó számjegy törlése', 'Backspace')}
          aria-label={tr('Utolsó számjegy törlése', 'Backspace')}
        >
          <Delete className="w-6 h-6" />
        </button>

        {/* Row 3 */}
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('7'))}
          className={numKeyClass}
        >
          7
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('8'))}
          className={numKeyClass}
        >
          8
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('9'))}
          className={numKeyClass}
        >
          9
        </button>
        <button
          type="button"
          onClick={() => handleKey(onSwap)}
          className={`${funcKeyClass} text-zinc-700 hover:text-zinc-950 dark:text-zinc-300 dark:hover:text-white`}
          title={tr('Kávé / víz csere', 'Swap Coffee / Water')}
          aria-label={tr('Kávé / víz csere', 'Swap Coffee / Water')}
        >
          <ArrowLeftRight className="w-5 h-5" />
        </button>

        {/* Row 4 */}
        <button
          type="button"
          onClick={() => handleKey(onDecimal)}
          className={`${numKeyClass} text-3xl font-bold`}
        >
          .
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('0'))}
          className={numKeyClass}
        >
          0
        </button>
        <button
          type="button"
          onClick={() => handleKey(() => onDigit('00'))}
          className={`${numKeyClass} text-xl text-zinc-600 dark:text-zinc-400`}
        >
          00
        </button>
        <button
          type="button"
          onClick={() => handleKey(onClear)}
          className={funcKeyClass}
          title={tr('Nullázás', 'Tare / Reset')}
          aria-label={tr('Nullázás', 'Tare / Reset')}
        >
          <RotateCcw className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
