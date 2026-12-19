import { Moon, Sun, Languages, Volume2, VolumeX, Settings } from 'lucide-react';
import { TRANSLATIONS } from '../data/translations';
import type { AppSettings } from '../types/coffee';
import { useModal } from '../utils/useModal';

interface HeaderMenuProps {
  settings: AppSettings;
  onToggleDark: () => void;
  onToggleLang: () => void;
  onToggleSound: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
}

const item = 'min-h-11 w-full px-3 rounded-xl flex items-center gap-3 text-left text-sm font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer';

export const HeaderMenu = ({ settings, onToggleDark, onToggleLang, onToggleSound, onOpenSettings, onClose }: HeaderMenuProps) => {
  const t = TRANSLATIONS[settings.lang];
  const ref = useModal(onClose);

  return (
    <>
      <div aria-hidden="true" className="fixed inset-0" onClick={onClose} />
      <div
        ref={ref}
        role="dialog"
        aria-label="Menu"
        tabIndex={-1}
        className="outline-none absolute right-0 top-full mt-2 min-w-52 p-1.5 rounded-2xl border shadow-2xl flex flex-col gap-1 bg-white border-zinc-200 text-zinc-800 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-200"
      >
        <button type="button" onClick={onToggleDark} className={item}>
          {settings.darkMode ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
          {settings.darkMode ? t.themeLight : t.themeDark}
        </button>
        <button type="button" onClick={onToggleLang} className={item}>
          <Languages className="w-4 h-4" />
          {settings.lang === 'hu' ? 'English' : 'Magyar'}
        </button>
        <button type="button" onClick={onToggleSound} className={item}>
          {settings.soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4 text-zinc-500" />}
          {settings.soundEnabled ? t.soundOn : t.soundOff}
        </button>
        <button type="button" onClick={onOpenSettings} className={item}>
          <Settings className="w-4 h-4" />
          {t.settings}
        </button>
      </div>
    </>
  );
};
