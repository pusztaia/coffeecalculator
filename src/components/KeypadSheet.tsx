import type { ComponentProps } from 'react';
import { Keypad } from './Keypad';
import { useModal } from '../utils/useModal';
import { TRANSLATIONS } from '../data/translations';

type KeypadSheetProps = ComponentProps<typeof Keypad> & {
  field: string;
  value: string;
  onClose: () => void;
};

export const KeypadSheet = ({ field, value, onClose, ...keypad }: KeypadSheetProps) => {
  const ref = useModal(onClose);
  const t = TRANSLATIONS[keypad.lang];

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-end">
      <div aria-hidden="true" className="flex-1" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={field}
        tabIndex={-1}
        className="sheet outline-none w-full max-w-md mx-auto rounded-t-3xl border border-b-0 p-3 flex flex-col gap-2.5 bg-white/90 border-zinc-200 dark:bg-zinc-950/90 dark:border-zinc-800 backdrop-blur-xl shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 px-1">
          <span className="text-sm text-zinc-500 dark:text-zinc-400 uppercase tracking-widest">
            {field} <span className="ml-2 text-2xl font-bold tabular-nums text-zinc-900 dark:text-zinc-100">{value} g</span>
          </span>
          <button type="button" onClick={onClose} className="cta min-h-11 px-5 rounded-full text-sm font-bold cursor-pointer active:scale-95">
            {t.done}
          </button>
        </div>
        <Keypad {...keypad} />
      </div>
    </div>
  );
};
