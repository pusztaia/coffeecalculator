import { useState, useEffect, useLayoutEffect, useCallback } from 'react';
import { BREWERS, MOKA_POT_SIZES } from './data/brewers';
import { getGrinder } from './data/grinders';
import type { Brewer, Recipe, DisplayField, AppSettings, RoastLevel, MokaPotSize, Strength } from './types/coffee';
import { TRANSLATIONS } from './data/translations';
import { DigitalDisplay } from './components/DigitalDisplay';
import { KeypadSheet } from './components/KeypadSheet';
import { parseLastSetup, isEvening } from './utils/lastSetup';
import { BrewerArtwork } from './components/BrewerArtwork';
import { MokaPotCupSelector } from './components/MokaPotCupSelector';
import { RoastGrindGuide } from './components/RoastGrindGuide';
import { BrewTimerModal } from './components/BrewTimerModal';
import { SettingsModal } from './components/SettingsModal';
import { BrewerPickerModal } from './components/BrewerPickerModal';
import { GrinderPickerModal } from './components/GrinderPickerModal';
import { sounds } from './utils/audio';
import { dependentValue } from './utils/ratio';
import { Play, ChevronDown, Flame, Snowflake, Menu } from 'lucide-react';
import { HeaderMenu } from './components/HeaderMenu';

const STRENGTH_RATIOS = {
  'moka-pot': { mild: 10.5, balanced: 9.4, strong: 7, concentrate: 6 },
  'cold-brew': { mild: 15, balanced: 10, strong: 8, concentrate: 5 },
  filter: { mild: 17.5, balanced: 15.5, strong: 13.5, concentrate: 8 },
} satisfies Record<string, Record<Strength, number>>;

const formatBrewTime = (sec: number) => (sec >= 3600 ? `${Math.round(sec / 3600)}h` : `${sec}s`);

const refreshApp = async () => {
  try {
    if (navigator.onLine) {
      await (await navigator.serviceWorker?.getRegistration())?.unregister();
      const own = (await caches.keys()).filter((k) => k.startsWith('coffeecalc-'));
      await Promise.all(own.map((k) => caches.delete(k)));
    }
  } catch {
    // reload anyway
  }
  location.reload();
};

const AURORA: Record<string, string> = {
  aeropress: 'text-amber-500',
  'aeropress-inverted': 'text-amber-500',
  'moka-pot': 'text-orange-600',
  v60: 'text-rose-400',
  'french-press': 'text-emerald-600',
  'cold-brew': 'text-sky-500',
};

const loadLastSetup = () => {
  let saved = null;
  try {
    saved = parseLastSetup(localStorage.getItem('coffeecalc-last'));
  } catch {
    // storage blocked
  }
  const brewer = BREWERS.find((b) => b.id === saved?.brewer) ?? BREWERS[0];
  const recipe = brewer.recipes.find((r) => r.id === saved?.recipe);
  if (saved && recipe) return { brewer, recipe, coffee: saved.coffee, water: saved.water, ratio: saved.ratio, cups: saved.cups };
  const first = BREWERS[0].recipes[0];
  return { brewer: BREWERS[0], recipe: first, coffee: String(first.defaultCoffee), water: String(first.defaultWater), ratio: first.defaultRatio, cups: 3 };
};

const MOKA_BREWER = BREWERS.find((b) => b.id === 'moka-pot')!;
const COLD_BREW_BREWER = BREWERS.find((b) => b.id === 'cold-brew')!;

export default function App() {
  // Application Settings
  const [settings, setSettings] = useState<AppSettings>(() => {
    const defaults: AppSettings = { soundEnabled: true, themeColor: 'amber', darkMode: false, lang: 'hu', grinder: 'timemore-c2' };
    try {
      return { ...defaults, ...JSON.parse(localStorage.getItem('coffeecalc-settings') ?? '{}') };
    } catch {
      return defaults;
    }
  });

  useEffect(() => {
    sounds.enabled = settings.soundEnabled;
    try {
      localStorage.setItem('coffeecalc-settings', JSON.stringify(settings));
    } catch {
      // private mode or storage blocked: settings just won't persist
    }
  }, [settings]);

  const toggleSound = () => {
    const next = !settings.soundEnabled;
    sounds.enabled = next;
    setSettings((s) => ({ ...s, soundEnabled: next }));
    if (next) sounds.playTareBeep();
  };

  // Current Brewer and Recipe (Default to AeroPress or Moka Pot)
  const [last] = useState(loadLastSetup);
  const [currentBrewer, setCurrentBrewer] = useState<Brewer>(last.brewer);
  const [currentRecipe, setCurrentRecipe] = useState<Recipe>(last.recipe);

  // Scale Inputs & State
  const [ratio, setRatio] = useState<number>(last.ratio);
  const [activeField, setActiveField] = useState<DisplayField>('coffee');
  const [coffeeInput, setCoffeeInput] = useState<string>(last.coffee);
  const [waterInput, setWaterInput] = useState<string>(last.water);

  const [replaceOnType, setReplaceOnType] = useState(true);

  // Moka Pot specific cup size
  const [mokaCupSize, setMokaCupSize] = useState<number>(last.cups);

  // Roast & Grind
  const [roastLevel, setRoastLevel] = useState<RoastLevel>('medium');

  // Modals
  const [showTimer, setShowTimer] = useState<boolean>(false);
  const [timerViewOnly, setTimerViewOnly] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showBrewerPicker, setShowBrewerPicker] = useState<boolean>(false);
  const [showGrinderPicker, setShowGrinderPicker] = useState<boolean>(false);

  const [showKeypad, setShowKeypad] = useState(false);
  const [hideEveningTip, setHideEveningTip] = useState(false);
  const [evening] = useState(() => isEvening(new Date().getHours()));

  useEffect(() => {
    try {
      localStorage.setItem('coffeecalc-last', JSON.stringify({ brewer: currentBrewer.id, recipe: currentRecipe.id, coffee: coffeeInput, water: waterInput, ratio, cups: mokaCupSize }));
    } catch {
      // storage blocked
    }
  }, [currentBrewer, currentRecipe, coffeeInput, waterInput, ratio, mokaCupSize]);

  const t = TRANSLATIONS[settings.lang];

  // Drive Tailwind's `dark:` variant, the page background and the browser chrome colour from one setting
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('dark', settings.darkMode);

    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.darkMode ? '#08080d' : '#f1f1f7');
  }, [settings.darkMode]);

  useEffect(() => {
    document.documentElement.lang = settings.lang;
  }, [settings.lang]);

  const ratioKind = currentBrewer.id === 'moka-pot' ? 'moka-pot' : currentBrewer.id === 'cold-brew' ? 'cold-brew' : 'filter';

  // Helper to recompute dependent field
  const computeDependent = useCallback(
    (source: DisplayField, val: string, currentRatio: number) => {
      const next = dependentValue(source, val, currentRatio);
      if (source === 'coffee') setWaterInput(next);
      else setCoffeeInput(next);
    },
    []
  );

  // Keypad Handlers
  const handleDigit = (digit: string) => {
    const current = replaceOnType ? '0' : activeField === 'coffee' ? coffeeInput : waterInput;
    if (current === '0' && digit === '00') return;
    const next = current === '0' ? digit : current + digit;
    if (next.length > 5) return;
    setReplaceOnType(false);
    if (activeField === 'coffee') setCoffeeInput(next);
    else setWaterInput(next);
    computeDependent(activeField, next, ratio);
  };

  const handleDecimal = () => {
    const current = replaceOnType ? '0' : activeField === 'coffee' ? coffeeInput : waterInput;
    if (current.includes('.')) return;
    setReplaceOnType(false);
    if (activeField === 'coffee') setCoffeeInput(current + '.');
    else setWaterInput(current + '.');
    computeDependent(activeField, current + '.', ratio);
  };

  const handleBackspace = () => {
    setReplaceOnType(false);
    if (activeField === 'coffee') {
      const next = coffeeInput.length > 1 ? coffeeInput.slice(0, -1) : '0';
      setCoffeeInput(next);
      computeDependent('coffee', next, ratio);
    } else {
      const next = waterInput.length > 1 ? waterInput.slice(0, -1) : '0';
      setWaterInput(next);
      computeDependent('water', next, ratio);
    }
  };

  const handleClear = () => {
    sounds.playTareBeep();
    if (activeField === 'coffee') {
      setCoffeeInput('0');
      setWaterInput('0');
    } else {
      setWaterInput('0');
      setCoffeeInput('0');
    }
  };

  const handleSwap = () => {
    sounds.playKeyClick();
    setReplaceOnType(true);
    setActiveField((prev) => (prev === 'coffee' ? 'water' : 'coffee'));
  };

  const handleNudgeRatio = (delta: number) => {
    const nextRatio = Math.max(1, Math.min(25, parseFloat((ratio + delta).toFixed(1))));
    setRatio(nextRatio);
    if (activeField === 'coffee') {
      computeDependent('coffee', coffeeInput, nextRatio);
    } else {
      computeDependent('water', waterInput, nextRatio);
    }
  };

  const handleScrub = (value: number) => {
    const next = String(value);
    setReplaceOnType(true);
    if (activeField === 'coffee') setCoffeeInput(next);
    else setWaterInput(next);
    computeDependent(activeField, next, ratio);
  };

  // Switch Brewer & Recipe
  const handleSelectBrewer = (brewer: Brewer, recipe?: Recipe) => {
    setReplaceOnType(true);
    setCurrentBrewer(brewer);
    const rec = recipe || brewer.recipes[0];
    setCurrentRecipe(rec);
    setRatio(rec.defaultRatio);

    if (brewer.id === 'moka-pot') {
      const size3 = MOKA_POT_SIZES.find((s) => s.cups === 3) || MOKA_POT_SIZES[2];
      setCoffeeInput(size3.coffeeGrams.toString());
      setWaterInput(size3.waterMl.toString());
      setMokaCupSize(size3.cups);
      setRatio(size3.waterMl / size3.coffeeGrams);
    } else {
      setCoffeeInput(rec.defaultCoffee.toString());
      setWaterInput(rec.defaultWater.toString());
    }
  };

  // Moka Pot Cup Size Change
  const handleSelectMokaSize = (size: MokaPotSize) => {
    sounds.playKeyClick();
    setReplaceOnType(true);
    setMokaCupSize(size.cups);
    setCoffeeInput(size.coffeeGrams.toString());
    setWaterInput(size.waterMl.toString());
    setRatio(size.waterMl / size.coffeeGrams);
  };

  // Strength preset buttons
  const handleSetStrength = (str: Strength) => {
    sounds.playKeyClick();
    const newRatio = STRENGTH_RATIOS[ratioKind][str];
    setRatio(newRatio);
    if (activeField === 'coffee') {
      computeDependent('coffee', coffeeInput, newRatio);
    } else {
      computeDependent('water', waterInput, newRatio);
    }
  };

  // Keyboard shortcut listener for desktop users
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented || showMenu || showTimer || showSettings || showBrewerPicker || showGrinderPicker || e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key >= '0' && e.key <= '9') {
        handleDigit(e.key);
      } else if (e.key === '.' || e.key === ',') {
        handleDecimal();
      } else if (e.key === 'Backspace') {
        handleBackspace();
      } else if (e.key === 'Escape' || e.key.toLowerCase() === 'c') {
        handleClear();
      } else if (e.key.toLowerCase() === 's') {
        handleSwap();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [coffeeInput, waterInput, replaceOnType, activeField, ratio, showMenu, showTimer, showSettings, showBrewerPicker, showGrinderPicker]);

  const coffeeNum = parseFloat(coffeeInput) || 0;
  const waterNum = parseFloat(waterInput) || 0;

  return (
    <div className={`app-shell min-h-screen w-full flex flex-col items-center justify-start p-3 sm:p-5 pb-28 sm:pb-28 selection:bg-amber-500 selection:text-black font-sans antialiased transition-colors duration-200 ${
      'bg-zinc-100 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100'
    }`}>
      <div
        aria-hidden="true"
        className={`aurora fixed inset-0 pointer-events-none z-0 transition-colors duration-500 ${AURORA[currentBrewer.id]}`}
      />

      <div className="@container w-full max-w-lg md:max-w-5xl z-10">
      <div className="flex flex-col gap-3.5 @3xl:grid @3xl:grid-cols-2 @3xl:items-start @3xl:gap-x-5">
        {/* Top App Header / Scale Brand */}
        <header className="relative z-40 @3xl:col-span-2 flex flex-wrap items-center justify-between gap-2 px-1 min-[360px]:px-2 pt-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={refreshApp}
              aria-label={settings.lang === 'hu' ? 'Alkalmazás frissítése' : 'Refresh app'}
              title={settings.lang === 'hu' ? 'Alkalmazás frissítése' : 'Refresh app'}
              className="flex-shrink-0 min-h-11 min-w-11 flex items-center justify-center cursor-pointer active:scale-90 transition-transform"
            >
              <img
                src="favicon.svg"
                alt=""
                className="w-8 h-8 rounded-xl shadow-md object-cover border border-amber-500/20"
                width={32}
                height={32}
              />
            </button>
            <h1 className="sr-only min-[360px]:not-sr-only min-w-0 text-[15px] font-bold tracking-tight leading-[1.05]">
              Coffee<br />
              <span className="text-amber-800 dark:text-amber-400">Calculator</span>
            </h1>
          </div>

          <div className="relative flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                sounds.playKeyClick();
                setShowMenu((open) => !open);
              }}
              aria-expanded={showMenu}
              aria-label={settings.lang === 'hu' ? 'Menü' : 'Menu'}
              className="min-h-11 min-w-11 flex items-center justify-center rounded-xl border transition-colors cursor-pointer bg-white hover:bg-zinc-50 border-zinc-300 text-zinc-800 shadow-sm dark:bg-zinc-900 dark:hover:bg-zinc-800 dark:border-zinc-800 dark:text-zinc-200 dark:shadow-none"
            >
              <Menu className="w-5 h-5" />
            </button>
            {showMenu && (
              <HeaderMenu
                settings={settings}
                onToggleDark={() => {
                  sounds.playKeyClick();
                  setSettings((s) => ({ ...s, darkMode: !s.darkMode }));
                }}
                onToggleLang={() => {
                  sounds.playKeyClick();
                  setSettings((s) => ({ ...s, lang: s.lang === 'hu' ? 'en' : 'hu' }));
                }}
                onToggleSound={toggleSound}
                onOpenSettings={() => {
                  sounds.playKeyClick();
                  setShowMenu(false);
                  setShowSettings(true);
                }}
                onClose={() => setShowMenu(false)}
              />
            )}
          </div>
        </header>

        <div className="@container flex flex-col gap-3.5 min-w-0">
        {/* Primary Brewer Switcher Tabs: Focused on AeroPress, Moka Pot & Cold Brew */}
        <div data-tabs className="@container grid grid-cols-[repeat(auto-fit,minmax(4rem,1fr))] gap-1 p-1 rounded-2xl bg-zinc-500/10">
          {([
            { brewer: BREWERS[0], label: 'AeroPress', icon: null, ratio: `1:${BREWERS[0].recipes[0].defaultRatio}` },
            { brewer: MOKA_BREWER, label: settings.lang === 'hu' ? 'Kotyogós' : 'Moka', icon: Flame, ratio: '1:9.4' },
            { brewer: COLD_BREW_BREWER, label: 'ColdBrew', icon: Snowflake, ratio: '1:10' },
          ]).map(({ brewer, label, icon: Icon, ratio: tabRatio }) => (
            <button
              key={brewer.id}
              type="button"
              onClick={() => handleSelectBrewer(brewer)}
              className={`min-w-0 py-2 px-0.5 min-[360px]:px-1 rounded-xl tabular-nums text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${
                currentBrewer.id === brewer.id
                  ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm dark:bg-amber-400 dark:text-zinc-950 dark:border-amber-300 dark:shadow-none'
                  : 'text-zinc-600 hover:text-zinc-900 border-transparent hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-900/40'
              }`}
            >
              <span className="flex items-center justify-center gap-1 max-w-full break-words">
                {Icon && <Icon className="hidden @[18rem]:block w-3 h-3 flex-shrink-0" />}
                <span>{label}</span>
              </span>
              <span className="text-xs font-normal">{tabRatio}</span>
            </button>
          ))}

          {/* More Brewers Dropdown Button */}
          <button
            type="button"
            onClick={() => setShowBrewerPicker(true)}
            className={`min-w-0 py-2 px-0.5 min-[360px]:px-1 rounded-xl tabular-nums text-xs font-bold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer border ${
              currentBrewer.id !== 'aeropress' && currentBrewer.id !== 'moka-pot' && currentBrewer.id !== 'cold-brew'
                ? 'bg-zinc-900 text-white border-zinc-900 shadow-sm dark:bg-amber-400 dark:text-zinc-950 dark:border-amber-300 dark:shadow-none'
                : 'text-zinc-600 hover:text-zinc-900 border-transparent hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-900/40'
            }`}
          >
            <span className="flex items-center justify-center gap-1 max-w-full break-words">
              {currentBrewer.id !== 'aeropress' && currentBrewer.id !== 'moka-pot' && currentBrewer.id !== 'cold-brew'
                ? currentBrewer.nameEn.split(' ')[0]
                : (settings.lang === 'hu' ? 'Többi' : 'More')}
              <ChevronDown className="w-3 h-3 flex-shrink-0" />
            </span>
            <span className="text-xs font-normal">V60, French</span>
          </button>
        </div>

        {/* Special Moka Pot Cup Size & Physical Capacity Picker */}
        {currentBrewer.id === 'moka-pot' && (
          <MokaPotCupSelector
            selectedCups={mokaCupSize}
            onSelectSize={handleSelectMokaSize}
            themeColor={settings.themeColor}
            lang={settings.lang}
          />
        )}

        {/* Main Digital Scale Display */}
        <DigitalDisplay
          coffeeValue={coffeeInput}
          waterValue={waterInput}
          ratio={ratio}
          activeField={activeField}
          onSelectField={(field) => {
            sounds.playKeyClick();
            setReplaceOnType(true);
            setActiveField(field);
          }}
          onOpenKeypad={() => {
            sounds.playKeyClick();
            setShowKeypad(true);
          }}
          onNudgeRatio={(delta) => {
            sounds.playKeyClick();
            handleNudgeRatio(delta);
          }}
          onScrub={handleScrub}
          themeColor={settings.themeColor}
          lang={settings.lang}
        />

        {/* Quick Strength Preset Selector */}
        <div className="grid grid-cols-2 @[19rem]:grid-cols-4 gap-1 p-1 rounded-2xl bg-zinc-500/10 tabular-nums text-xs">
          {(['mild', 'balanced', 'strong', 'concentrate'] as const).map((str) => {
            const presetRatio = STRENGTH_RATIOS[ratioKind][str];
            const isSelected = Math.abs(ratio - presetRatio) < 0.25;
            return (
              <button
                key={str}
                type="button"
                onClick={() => handleSetStrength(str)}
                aria-pressed={isSelected}
                className={`min-h-11 py-1.5 px-0.5 rounded-xl active:scale-95 transition-all text-center cursor-pointer ${
                  isSelected
                    ? 'bg-white text-amber-900 font-bold shadow-sm dark:bg-zinc-800 dark:text-amber-400'
                    : 'text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <span className={`block text-xs max-w-full  break-words ${isSelected ? 'font-bold' : ''}`}>
                  {t[str]}
                </span>
                <span className="font-semibold text-xs">1:{presetRatio}</span>
              </button>
            );
          })}
        </div>

        {/* Selected recipe */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <button
            type="button"
            onClick={() => {
              sounds.playKeyClick();
              setTimerViewOnly(true);
              setShowTimer(true);
            }}
            aria-label={settings.lang === 'hu' ? 'Recept lépései' : 'Recipe steps'}
            className="flex flex-1 items-center gap-3 min-w-40 text-left cursor-pointer"
          >
            <BrewerArtwork brewerId={currentBrewer.id} themeColor={settings.themeColor} size={46} />
            <span className="min-w-0 block">
              <span role="heading" aria-level={2} className="block text-base font-bold leading-tight">
                {settings.lang === 'hu' ? currentRecipe.nameHu : currentRecipe.nameEn}
              </span>
              <span className="block text-xs mt-1 text-zinc-500 dark:text-zinc-400">
                {currentRecipe.tag && <span className="font-semibold text-amber-800 dark:text-amber-400">{currentRecipe.tag} · </span>}
                {formatBrewTime(currentRecipe.brewTimeSec)} · {settings.lang === 'hu' ? currentRecipe.creatorHu : currentRecipe.creatorEn}
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setShowBrewerPicker(true)}
            className="flex-shrink-0 min-h-11 px-3 rounded-full text-xs font-semibold bg-zinc-500/10 text-zinc-800 dark:text-zinc-200 cursor-pointer"
          >
            {t.recipe} ▾
          </button>
        </div>

        {!hideEveningTip && currentBrewer.id !== 'cold-brew' && evening && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectBrewer(COLD_BREW_BREWER)}
              className="flex-1 flex items-center gap-2 min-h-11 px-3 rounded-2xl text-left text-xs font-semibold bg-sky-500/15 text-sky-900 dark:text-sky-200 cursor-pointer"
            >
              <Snowflake className="w-4 h-4 flex-shrink-0" />
              {settings.lang === 'hu' ? 'Este van: indíts hideg főzést holnapra?' : 'Evening: start a cold brew for tomorrow?'}
            </button>
            <button type="button" onClick={() => setHideEveningTip(true)} aria-label={t.close} className="min-h-11 min-w-11 rounded-full bg-zinc-500/10 cursor-pointer">
              ✕
            </button>
          </div>
        )}

        </div>

        <div className="@container flex flex-col gap-3.5 min-w-0">
        {/* Roast Level & Grind Size Helper Guide (with Timemore C2 support!) */}
        <RoastGrindGuide
          roastLevel={roastLevel}
          onSelectRoast={setRoastLevel}
          grindSize={currentRecipe.grindSize}
          grinder={getGrinder(settings.grinder)}
          onOpenGrinderPicker={() => setShowGrinderPicker(true)}
          brewerId={currentRecipe.id === 'aeropress-rapid-cold-brew' ? 'aeropress' : currentBrewer.id}
          themeColor={settings.themeColor}
          isColdBrew={currentBrewer.id === 'cold-brew'}
          ownWaterTemp={currentRecipe.ownWaterTemp}
          lang={settings.lang}
        />

        {/* Footer tip */}
        <footer className="text-center text-xs tabular-nums py-3 text-zinc-500">
          {currentBrewer.id === 'aeropress'
            ? t.tipAeroPress
            : currentBrewer.id === 'moka-pot'
            ? t.tipMoka
            : currentBrewer.id === 'cold-brew'
            ? t.tipColdBrew
            : 'Coffee Calculator • Bench Scale Ratio Engine'}
        </footer>
        </div>
      </div>
      </div>

      {/* Single start action, in thumb reach */}
      <div className="fixed inset-x-0 z-30 px-3 pointer-events-none bottom-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="glass pointer-events-auto max-w-lg mx-auto p-1.5 rounded-full border">
          <button
            type="button"
            data-start
            disabled={coffeeNum <= 0}
            onClick={() => {
              sounds.playKeyClick();
              setTimerViewOnly(false);
              setShowTimer(true);
            }}
            className="cta disabled:opacity-40 w-full min-h-14 px-5 rounded-full font-bold text-base tracking-wide active:scale-[0.98] transition-transform flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>
              {settings.lang === 'hu' ? 'Indítás' : 'Start'} · {formatBrewTime(currentRecipe.brewTimeSec)}
            </span>
          </button>
        </div>
      </div>

      {showKeypad && (
        <KeypadSheet
          field={activeField === 'coffee' ? t.coffee : t.water}
          value={activeField === 'coffee' ? coffeeInput : waterInput}
          onClose={() => setShowKeypad(false)}
          onDigit={handleDigit}
          onDecimal={handleDecimal}
          onBackspace={handleBackspace}
          onClear={handleClear}
          onSwap={handleSwap}
          themeColor={settings.themeColor}
          lang={settings.lang}
        />
      )}

      {/* MODALS */}
      {showTimer && (
        <BrewTimerModal
          recipe={currentRecipe}
          coffeeGrams={coffeeNum}
          waterGrams={waterNum}
          roastLevel={roastLevel}
          themeColor={settings.themeColor}
          lang={settings.lang}
          viewOnly={timerViewOnly}
          soundEnabled={settings.soundEnabled}
          onToggleSound={toggleSound}
          onClose={() => setShowTimer(false)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={(newSet) => setSettings((s) => ({ ...s, ...newSet }))}
          onToggleSound={toggleSound}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showGrinderPicker && (
        <GrinderPickerModal
          currentGrinder={getGrinder(settings.grinder)}
          onSelect={(id) => setSettings((s) => ({ ...s, grinder: id }))}
          lang={settings.lang}
          onClose={() => setShowGrinderPicker(false)}
        />
      )}

      {showBrewerPicker && (
        <BrewerPickerModal
          currentBrewer={currentBrewer}
          currentRecipe={currentRecipe}
          onSelectBrewerAndRecipe={(brewer, recipe) => handleSelectBrewer(brewer, recipe)}
          themeColor={settings.themeColor}
          lang={settings.lang}
          onClose={() => setShowBrewerPicker(false)}
        />
      )}
    </div>
  );
}
