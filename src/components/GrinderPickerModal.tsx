import React from 'react';
import { GRINDERS } from '../data/grinders';
import type { Grinder } from '../data/grinders';
import { TRANSLATIONS } from '../data/translations';
import { useModal } from '../utils/useModal';
import { X, Check } from 'lucide-react';
import { sounds } from '../utils/audio';

interface GrinderPickerModalProps {
  currentGrinder: Grinder;
  onSelect: (id: string) => void;
  lang: 'hu' | 'en';
  onClose: () => void;
}

export const GrinderPickerModal: React.FC<GrinderPickerModalProps> = ({ currentGrinder, onSelect, lang, onClose }) => {
  const t = TRANSLATIONS[lang];
  const dialogRef = useModal(onClose);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-3 sm:p-4">
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={t.grinder} tabIndex={-1} className="outline-none w-full max-w-md bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-5 shadow-2xl flex flex-col gap-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-900">
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100 tabular-nums">{t.grinder}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="min-h-11 min-w-11 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {GRINDERS.map((g) => {
            const isSelected = g.id === currentGrinder.id;
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => {
                  sounds.playKeyClick();
                  onSelect(g.id);
                  onClose();
                }}
                className={`min-h-14 px-4 py-2.5 rounded-2xl border flex items-center justify-between gap-3 text-left tabular-nums transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-zinc-100 dark:bg-zinc-900 border-amber-500/70 ring-1 ring-amber-500/40'
                    : 'bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700'
                }`}
              >
                <span className="flex flex-col">
                  <span className="font-bold text-sm text-zinc-900 dark:text-zinc-100">{g.name}</span>
                  <span className="text-xs text-zinc-500">
                    {g.hint?.[lang] ?? (g.dial ? 'rotation.number.tick' : lang === 'hu' ? 'kattintás nullától' : 'clicks from zero')}
                  </span>
                </span>
                {isSelected && (
                  <span className="w-5 h-5 rounded-full bg-amber-500 text-zinc-950 flex items-center justify-center flex-shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
