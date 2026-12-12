import React, { useState } from 'react';
import type { RoastLevel, GrindSize, ThemeColor } from '../types/coffee';
import { TRANSLATIONS } from '../data/translations';
import { getTempDisplay } from '../data/brewers';
import { BREW_METHODS, calculateThirds, describeSetting, formatRange, formatSetting, getGrinderSetting, getRpm, unitLabel } from '../data/grinders';
import type { Grinder } from '../data/grinders';
import { Thermometer, Gauge, Disc3, Minus, Plus, AlertTriangle, ChevronDown } from 'lucide-react';
import { sounds } from '../utils/audio';

interface RoastGrindGuideProps {
  roastLevel: RoastLevel;
  onSelectRoast: (roast: RoastLevel) => void;
  grindSize: GrindSize;
  grinder: Grinder;
  onOpenGrinderPicker: () => void;
  brewerId: string;
  themeColor: ThemeColor;
  darkMode: boolean;
  isColdBrew?: boolean;
  lang: 'hu' | 'en';
}

export const RoastGrindGuide: React.FC<RoastGrindGuideProps> = ({
  roastLevel,
  onSelectRoast,
  grindSize,
  grinder,
  onOpenGrinderPicker,
  brewerId,
  themeColor,
  darkMode,
  isColdBrew = false,
  lang,
}) => {
  const t = TRANSLATIONS[lang];
  const setting = getGrinderSetting(grinder, roastLevel, brewerId);
  const currentKey = `${grinder.id}-${roastLevel}-${brewerId}`;
  const unit = unitLabel(grinder, lang, t.clicks);
  const rpmNow = getRpm(grinder, roastLevel);
  const rangeLabel = (roast: RoastLevel) => {
    const r = getGrinderSetting(grinder, roast, brewerId);
    return formatRange(grinder, r.min, r.max);
  };

  const [userClicks, setUserClicks] = useState<{ key: string; clicks: number } | null>(null);
  const [showAllMethods, setShowAllMethods] = useState(false);
  const customClicks = userClicks?.key === currentKey ? userClicks.clicks : setting.recommended;

  const grindSizes: { id: GrindSize; label: string; dots: number }[] = [
    { id: 'fine', label: t.fine, dots: 2 },
    { id: 'medium-fine', label: t.mediumFine, dots: 3 },
    { id: 'medium', label: t.medium, dots: 4 },
    { id: 'medium-coarse', label: t.mediumCoarse, dots: 5 },
    { id: 'coarse', label: t.coarse, dots: 6 },
  ];

  const getAccentClass = () => {
    switch (themeColor) {
      case 'amber':
        return darkMode
          ? 'text-amber-400 border-amber-500/50 bg-amber-500/10'
          : 'text-amber-800 border-amber-500 bg-amber-50';
      case 'emerald':
        return darkMode
          ? 'text-emerald-400 border-emerald-500/50 bg-emerald-500/10'
          : 'text-emerald-800 border-emerald-500 bg-emerald-50';
      case 'white':
      default:
        return darkMode
          ? 'text-zinc-100 border-zinc-400 bg-zinc-700/30'
          : 'text-zinc-900 border-zinc-600 bg-zinc-100';
    }
  };

  const cardBg = darkMode ? 'bg-zinc-950/70 border-zinc-800/80 text-zinc-100' : 'bg-white border-zinc-200 text-zinc-900 shadow-sm';
  const subCardBg = darkMode ? 'bg-zinc-900/60 border-zinc-800/70' : 'bg-zinc-50 border-zinc-200';
  const inactiveBtn = darkMode ? 'bg-zinc-900/80 text-zinc-400 hover:text-zinc-200 border-zinc-800' : 'bg-white text-zinc-600 hover:text-zinc-900 border-zinc-200';

  const handleAdjustClick = (delta: number) => {
    sounds.playKeyClick();
    setUserClicks({
      key: currentKey,
      clicks: Math.max(grinder.floor, Math.min(grinder.ceiling, customClicks + delta)),
    });
  };

  return (
    <div className={`card w-full rounded-3xl border p-3.5 flex flex-col gap-3.5 font-mono text-xs transition-colors duration-200 ${cardBg}`}>
      {/* 1. Roast Level selection & recommended water temperature */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className={`flex items-center gap-1.5 font-medium ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            <Thermometer className="w-4 h-4 text-rose-500" />
            {t.roastLevel} & {t.waterTemp}
          </span>
          <span className={`font-bold px-2 py-0.5 rounded border ${darkMode ? 'bg-zinc-900 text-zinc-200 border-zinc-800' : 'bg-zinc-100 text-zinc-800 border-zinc-200'}`}>
            {getTempDisplay(roastLevel, isColdBrew, lang)}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(['light', 'medium', 'dark'] as RoastLevel[]).map((level) => {
            const isSelected = roastLevel === level;
            return (
              <button
                key={level}
                type="button"
                onClick={() => {
                  sounds.playKeyClick();
                  onSelectRoast(level);
                }}
                className={`py-1.5 px-2 rounded-xl text-center transition-all cursor-pointer border ${
                  isSelected ? getAccentClass() : inactiveBtn
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 rounded-full ${
                      level === 'light'
                        ? 'bg-amber-600'
                        : level === 'medium'
                        ? 'bg-amber-800'
                        : 'bg-zinc-900 border border-amber-900'
                    }`}
                  />
                  <span className="capitalize font-semibold text-[11px]">
                    {level === 'light'
                      ? t.lightRoast
                      : level === 'medium'
                      ? t.mediumRoast
                      : t.darkRoast}
                  </span>
                </div>
                <div className="text-[10px] opacity-75 font-mono mt-0.5">
                  {formatSetting(grinder, getGrinderSetting(grinder, level, brewerId).recommended)}{unit}{getRpm(grinder, level) ? ` · ${getRpm(grinder, level)} RPM` : ''}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Grind Size visual scale */}
      <div className={`pt-2 border-t ${darkMode ? 'border-zinc-900' : 'border-zinc-200'}`}>
        <div className="flex items-center justify-between mb-2">
          <span className={`flex items-center gap-1.5 font-medium ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            <Gauge className="w-4 h-4 text-amber-500" />
            {t.grindSize}
          </span>
          <span className={`font-semibold text-[11px] capitalize ${darkMode ? 'text-zinc-300' : 'text-zinc-800'}`}>
            {grindSizes.find((g) => g.id === grindSize)?.label}
          </span>
        </div>

        {/* Visual particle size indicator */}
        <div className="grid grid-cols-5 gap-1.5">
          {grindSizes.map((item) => {
            const isSelected = grindSize === item.id;
            return (
              <div
                key={item.id}
                aria-current={isSelected}
                className={`py-2 px-1 rounded-xl flex flex-col items-center justify-center gap-1.5 border ${
                  isSelected ? getAccentClass() : inactiveBtn
                }`}
                title={item.label}
              >
                {/* Visual particle size dots */}
                <div className="h-4 flex items-center justify-center">
                  <div
                    className="rounded-full bg-current transition-all"
                    style={{
                      width: `${item.dots * 2.2 + 2}px`,
                      height: `${item.dots * 2.2 + 2}px`,
                    }}
                  />
                </div>
                <span className="text-[11px] font-mono leading-none truncate max-w-full text-center">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

        {/* 3. Selected grinder: setting and click card */}
        <div className={`p-3 rounded-xl border flex flex-col gap-2 ${subCardBg}`}>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => {
                sounds.playKeyClick();
                onOpenGrinderPicker();
              }}
              aria-label={`${t.grinder}: ${grinder.name}`}
              className="flex items-center gap-1.5 min-h-11 text-left text-xs font-semibold text-amber-500 cursor-pointer active:scale-95 transition-transform"
            >
              <Disc3 className="w-4 h-4 flex-shrink-0 animate-[spin_6s_linear_infinite]" />
              <span>{grinder.name}</span>
              <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            </button>
            <span className={`text-[11px] ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
              {describeSetting(grinder, roastLevel, brewerId, lang)}
            </span>
          </div>

        <div className="flex items-center justify-between bg-zinc-950/20 p-2.5 rounded-lg border border-zinc-800/40">
          <div>
            <span className={`text-[11px] block font-medium ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
              {grinder.dial ? t.grinderDial : grinder.unit ? t.grinderSteps : t.grinderClicks}:
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-bold font-mono text-amber-500">
                {formatSetting(grinder, customClicks)}
              </span>
              <span className={`text-xs ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                {unit.trim()} ({t.recommended}: {formatRange(grinder, setting.min, setting.max)})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleAdjustClick(-1)}
              aria-label={lang === 'hu' ? 'Finomabb (-1 klikk)' : 'Finer (-1 click)'}
              className={`p-2 rounded-lg border transition-all active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-400 ${
                darkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700' : 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-300 shadow-sm'
              }`}
              title={lang === 'hu' ? '1 klikkel finomabb (-1)' : '1 click finer (-1)'}
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleAdjustClick(1)}
              aria-label={lang === 'hu' ? 'Durvább (+1 klikk)' : 'Coarser (+1 click)'}
              className={`p-2 rounded-lg border transition-all active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-400 ${
                darkMode ? 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border-zinc-700' : 'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-300 shadow-sm'
              }`}
              title={lang === 'hu' ? '1 klikkel durvább (+1)' : '1 click coarser (+1)'}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {grinder.rpm && rpmNow && (
          <div className={`flex flex-col gap-1 text-[11px] p-2 rounded-lg border ${darkMode ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-700'}`}>
            <span className="font-semibold text-amber-500">
              {lang === 'hu'
                ? `Az ajánlás ${rpmNow} RPM-et feltételez (állítható: ${grinder.rpm.min}–${grinder.rpm.max})`
                : `Settings assume ${rpmNow} RPM (adjustable ${grinder.rpm.min}–${grinder.rpm.max})`}
            </span>
            <span>{grinder.rpm.low[lang]}</span>
            <span>{grinder.rpm.high[lang]}</span>
            <span className="opacity-75">
              {lang === 'hu' ? 'Világos' : 'Light'} {grinder.rpm.byRoast.light} · {lang === 'hu' ? 'Közepes' : 'Medium'} {grinder.rpm.byRoast.medium} · {lang === 'hu' ? 'Sötét' : 'Dark'} {grinder.rpm.byRoast.dark} RPM
            </span>
          </div>
        )}

        {/* Quick Roast & Clicks Reference Guide for Current Grind Size / Brewer */}
        {(() => {
          const lightLabel = rangeLabel('light');
          const mediumLabel = rangeLabel('medium');
          const darkLabel = rangeLabel('dark');

          return (
            <div className={`flex flex-wrap items-center gap-1.5 text-[10px] p-2 rounded-lg border ${
              darkMode ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-700'
            }`}>
              <span className="font-semibold text-amber-500">{grinder.short}:</span>
              <button
                type="button"
                onClick={() => {
                  sounds.playKeyClick();
                  onSelectRoast('light');
                }}
                className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                  roastLevel === 'light'
                    ? 'bg-amber-500/20 text-amber-500 dark:text-amber-400 font-bold border border-amber-500/40'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {lightLabel}{unit} ({t.lightRoast})
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  sounds.playKeyClick();
                  onSelectRoast('medium');
                }}
                className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                  roastLevel === 'medium'
                    ? 'bg-amber-500/20 text-amber-500 dark:text-amber-400 font-bold border border-amber-500/40'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {mediumLabel}{unit} ({t.mediumRoast})
              </button>
              <span>•</span>
              <button
                type="button"
                onClick={() => {
                  sounds.playKeyClick();
                  onSelectRoast('dark');
                }}
                className={`px-1.5 py-0.5 rounded transition-all cursor-pointer ${
                  roastLevel === 'dark'
                    ? 'bg-amber-500/20 text-amber-500 dark:text-amber-400 font-bold border border-amber-500/40'
                    : 'opacity-70 hover:opacity-100'
                }`}
              >
                {darkLabel}{unit} ({t.darkRoast})
              </button>
            </div>
          );
        })()}

        {/* Visual setting position slider track */}
        {(() => {
          const data = { min: grinder.floor, max: grinder.ceiling };
          const range = data.max - data.min;
          return (
            <div className="px-1 pt-1">
              <div className="flex items-center justify-between text-[9px] font-mono opacity-60 mb-1">
                <span>{formatSetting(grinder, data.min)} (Min)</span>
                <span>{formatSetting(grinder, Math.floor(data.min + range / 3))} (Light)</span>
                <span>{formatSetting(grinder, Math.floor(data.min + (2 * range) / 3))} (Medium)</span>
                <span>{formatSetting(grinder, data.max)} (Max)</span>
              </div>
              <div className="w-full bg-zinc-700/30 rounded-full h-1.5 relative overflow-hidden">
                <div
                  className="h-full bg-amber-500 rounded-full transition-all duration-200"
                  style={{ width: `${Math.min(100, Math.max(0, ((customClicks - data.min) / range) * 100))}%` }}
                />
              </div>
            </div>
          );
        })()}

        {!grinder.unit && (
          <div className={`flex items-center gap-1.5 text-[11px] italic pt-1 ${darkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
            <span>{grinder.protectBurrs ? t.zeroPointNote : t.zeroPointNoteGeneric}</span>
          </div>
        )}

        {/* Honest Coffee Guide Complete Table Toggle */}
        <div className="pt-1 border-t border-zinc-800/20">
          <button
            type="button"
            onClick={() => {
              sounds.playKeyClick();
              setShowAllMethods(!showAllMethods);
            }}
            className={`w-full py-1.5 px-2.5 rounded-lg border text-[11px] font-sans flex items-center justify-between transition-all cursor-pointer ${
              darkMode ? 'bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 border-zinc-700/60' : 'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-300 shadow-sm'
            }`}
          >
            <span className="font-semibold text-amber-500">
              {lang === 'hu' ? 'Honest Coffee Guide (Mind a 13 módszer)' : 'Honest Coffee Guide (All 13 Methods)'}
            </span>
            <span className="text-[10px] opacity-75">{showAllMethods ? '▲' : '▼'}</span>
          </button>

          {showAllMethods && (
            <div className={`mt-2 rounded-lg border overflow-hidden text-[10px] font-mono ${
              darkMode ? 'bg-zinc-950/40 border-zinc-800' : 'bg-white border-zinc-200 shadow-sm'
            }`}>
              <div className={`grid grid-cols-5 p-2 font-semibold border-b ${
                darkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-300' : 'bg-zinc-100 border-zinc-200 text-zinc-700'
              }`}>
                <span className="col-span-2">{lang === 'hu' ? 'Módszer' : 'Brew Method'}</span>
                <span className="text-center text-amber-500">{lang === 'hu' ? 'Világos (1/3)' : 'Light (1/3)'}</span>
                <span className="text-center text-amber-600">{lang === 'hu' ? 'Közepes (2/3)' : 'Med (2/3)'}</span>
                <span className="text-center text-amber-700">{lang === 'hu' ? 'Sötét (3/3)' : 'Dark (3/3)'}</span>
              </div>
              <div className="divide-y divide-zinc-800/40 max-h-56 overflow-y-auto">
                {BREW_METHODS.map((m) => {
                  const [lo, hi] = grinder.ranges[m.id];
                  const l = calculateThirds(lo, hi, 'light');
                  const med = calculateThirds(lo, hi, 'medium');
                  const d = calculateThirds(lo, hi, 'dark');

                  return (
                    <div
                      key={m.id}
                      className={`grid grid-cols-5 p-1.5 items-center hover:bg-amber-500/10 transition-colors ${
                        darkMode ? 'text-zinc-300' : 'text-zinc-800'
                      }`}
                    >
                      <div className="col-span-2">
                        <span className="font-semibold block">{lang === 'hu' ? m.nameHu : m.nameEn}</span>
                        <span className="text-[9px] opacity-60">({formatRange(grinder, lo, hi)})</span>
                      </div>
                      <span className="text-center font-bold text-amber-500">
                        {formatRange(grinder, l.min, l.max)}
                      </span>
                      <span className="text-center font-bold text-amber-600">
                        {formatRange(grinder, med.min, med.max)}
                      </span>
                      <span className="text-center font-bold text-amber-700">
                        {formatRange(grinder, d.min, d.max)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
