import React from 'react';
import { Delete, RotateCcw, ArrowLeftRight } from 'lucide-react';
import type { ThemeColor } from '../types/coffee';
import { sounds } from '../utils/audio';

interface KeypadProps {
  onDigit: (digit: string) => void;
  onDecimal: () => void;
  onBackspace: () => void;
  onClear: () => void;
  onSwap: () => void;
  themeColor: ThemeColor;
  lang: 'hu' | 'en';
}

export const Keypad: React.FC<KeypadProps> = ({
  onDigit,
  onDecimal,
  onBackspace,
  onClear,
  onSwap,
  themeColor,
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

  return (
    <div className="w-full">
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
