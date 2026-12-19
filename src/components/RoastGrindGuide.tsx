import React, { useState } from 'react';
import type { RoastLevel, GrindSize, ThemeColor } from '../types/coffee';
import { TRANSLATIONS } from '../data/translations';
import { getTempDisplay } from '../data/brewers';
import { BREW_METHODS, calculateThirds, formatRange, formatSetting, getGrinderSetting, getRpm, unitLabel } from '../data/grinders';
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
  isColdBrew?: boolean;
  ownWaterTemp?: boolean;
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
  isColdBrew = false,
  ownWaterTemp = false,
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
        return 'text-amber-800 border-amber-500 bg-amber-50 dark:text-amber-400 dark:border-amber-500/50 dark:bg-amber-500/10';
      case 'emerald':
        return 'text-emerald-800 border-emerald-500 bg-emerald-50 dark:text-emerald-400 dark:border-emerald-500/50 dark:bg-emerald-500/10';
      case 'white':
      default:
        return 'text-zinc-900 border-zinc-600 bg-zinc-100 dark:text-zinc-100 dark:border-zinc-400 dark:bg-zinc-700/30';
    }
  };

  const cardBg = 'bg-white border-zinc-200 text-zinc-900 shadow-sm dark:bg-zinc-950/70 dark:border-zinc-800/80 dark:text-zinc-100 dark:shadow-none';
  const subCardBg = 'bg-zinc-50 border-zinc-200 dark:bg-zinc-900/60 dark:border-zinc-800/70';
  const inactiveBtn = 'bg-white text-zinc-600 hover:text-zinc-900 border-zinc-200 dark:bg-zinc-900/80 dark:text-zinc-400 dark:hover:text-zinc-200 dark:border-zinc-800';

  const handleAdjustClick = (delta: number) => {
    sounds.playKeyClick();
    setUserClicks({
      key: currentKey,
      clicks: Math.max(grinder.floor, Math.min(grinder.ceiling, customClicks + delta)),
    });
  };

  return (
    <div className={`card @container w-full rounded-3xl border p-3.5 flex flex-col gap-3.5 tabular-nums text-xs transition-colors duration-200 ${cardBg}`}>
      {/* 1. Roast Level selection & recommended water temperature */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
            <Thermometer className="w-4 h-4 text-rose-500" />
            {t.roastLevel} & {t.waterTemp}
          </span>
          <span className="font-bold px-2 py-0.5 rounded border bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-900 dark:text-zinc-200 dark:border-zinc-800">
            {ownWaterTemp
              ? (lang === 'hu' ? 'recept szerint' : 'per recipe')
              : getTempDisplay(roastLevel, isColdBrew, lang)}
          </span>
        </div>

        <div className="grid grid-cols-1 @[15rem]:grid-cols-3 gap-1.5">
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
                className={`min-h-11 py-1.5 px-2 rounded-xl text-center transition-all cursor-pointer border ${
                  isSelected ? getAccentClass() : inactiveBtn
                }`}
              >
                <div className="flex items-center justify-center gap-1.5">
                  <span
                    className={`w-2.5 h-2.5 flex-shrink-0 rounded-full ${
                      level === 'light'
                        ? 'bg-amber-600'
                        : level === 'medium'
                        ? 'bg-amber-800'
                        : 'bg-zinc-900 border border-amber-900'
                    }`}
                  />
                  <span className="capitalize font-semibold text-xs">
                    {level === 'light'
                      ? t.lightRoast
                      : level === 'medium'
                      ? t.mediumRoast
                      : t.darkRoast}
                  </span>
                </div>
                <div className="text-xs tabular-nums mt-0.5">
                  {formatSetting(grinder, getGrinderSetting(grinder, level, brewerId).recommended)}{unit}{getRpm(grinder, level) ? ` · ${getRpm(grinder, level)} RPM` : ''}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Grind Size visual scale */}
      <div className="@container pt-2 border-t border-zinc-200 dark:border-zinc-900">
        <div className="flex items-center justify-between mb-2">
          <span className="flex items-center gap-1.5 font-medium text-zinc-600 dark:text-zinc-400">
            <Gauge className="w-4 h-4 text-amber-500" />
            {t.grindSize}
          </span>
          <span className="font-semibold text-xs capitalize text-zinc-800 dark:text-zinc-300">
            {grindSizes.find((g) => g.id === grindSize)?.label}
          </span>
        </div>

        {/* Visual particle size indicator */}
        <div className="grid grid-cols-3 @[19rem]:grid-cols-5 gap-1.5">
          {grindSizes.map((item) => {
            const isSelected = grindSize === item.id;
            return (
              <div
                key={item.id}
                aria-current={isSelected}
                className={`py-2 px-0.5 rounded-xl flex flex-col items-center justify-start gap-1.5 border ${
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
                <span className="text-xs leading-tight text-center">
                  {item.label.split(' (')[0]}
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
              className="flex items-center gap-1.5 min-h-11 text-left text-xs font-semibold text-amber-700 dark:text-amber-400 cursor-pointer active:scale-95 transition-transform"
            >
              <Disc3 className="w-4 h-4 flex-shrink-0 animate-[spin_6s_linear_infinite]" />
              <span>{grinder.name}</span>
              <ChevronDown className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
            </button>
          </div>

        <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-lg border bg-white border-zinc-200 dark:bg-zinc-950/20 dark:border-zinc-800/40">
          <div className="flex-1 min-w-40">
            <span className="text-xs block font-medium text-zinc-600 dark:text-zinc-400">
              {grinder.dial ? t.grinderDial : grinder.unit ? t.grinderSteps : t.grinderClicks}:
            </span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-2xl font-bold tabular-nums text-amber-700 dark:text-amber-400">
                {formatSetting(grinder, customClicks)}
              </span>
              <span className="text-xs text-zinc-600 dark:text-zinc-400">
                {unit.trim()} ({t.recommended}: {formatRange(grinder, setting.min, setting.max)})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleAdjustClick(-1)}
              aria-label={lang === 'hu' ? 'Finomabb (-1)' : 'Finer (-1)'}
              className={`min-h-11 min-w-11 flex items-center justify-center rounded-lg border transition-all active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-400 ${
                'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-300 shadow-sm dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-zinc-700 dark:shadow-none'
              }`}
              title={lang === 'hu' ? 'Finomabb (-1)' : 'Finer (-1)'}
            >
              <Minus className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => handleAdjustClick(1)}
              aria-label={lang === 'hu' ? 'Durvább (+1)' : 'Coarser (+1)'}
              className={`min-h-11 min-w-11 flex items-center justify-center rounded-lg border transition-all active:scale-95 cursor-pointer focus-visible:ring-2 focus-visible:ring-amber-400 ${
                'bg-white hover:bg-zinc-100 text-zinc-800 border-zinc-300 shadow-sm dark:bg-zinc-800 dark:hover:bg-zinc-700 dark:text-zinc-200 dark:border-zinc-700 dark:shadow-none'
              }`}
              title={lang === 'hu' ? 'Durvább (+1)' : 'Coarser (+1)'}
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>
        </div>

        {grinder.rpm && rpmNow && (
          <details className="text-xs px-2 rounded-lg border bg-zinc-100 border-zinc-200 text-zinc-700 dark:bg-zinc-900/80 dark:border-zinc-800 dark:text-zinc-300">
            <summary className="min-h-11 content-center cursor-pointer font-semibold text-amber-800 dark:text-amber-400">
              {lang === 'hu'
                ? `Az ajánlás ${rpmNow} RPM-et feltételez (állítható: ${grinder.rpm.min}–${grinder.rpm.max})`
                : `Settings assume ${rpmNow} RPM (adjustable ${grinder.rpm.min}–${grinder.rpm.max})`}
            </summary>
            <div className="flex flex-col gap-1 pb-2">
            <span>{grinder.rpm.low[lang]}</span>
            <span>{grinder.rpm.high[lang]}</span>
            <span>
              {lang === 'hu' ? 'Világos' : 'Light'} {grinder.rpm.byRoast.light} · {lang === 'hu' ? 'Közepes' : 'Medium'} {grinder.rpm.byRoast.medium} · {lang === 'hu' ? 'Sötét' : 'Dark'} {grinder.rpm.byRoast.dark} RPM
            </span>
            </div>
          </details>
        )}

        {/* Quick ranges per roast */}
        <div className="grid grid-cols-1 @[15rem]:grid-cols-3 gap-1.5 text-xs">
          {(['light', 'medium', 'dark'] as RoastLevel[]).map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={roastLevel === level}
              onClick={() => {
                sounds.playKeyClick();
                onSelectRoast(level);
              }}
              className={`min-h-11 px-1 py-1 rounded-lg border cursor-pointer ${roastLevel === level ? `${getAccentClass()} font-bold` : inactiveBtn}`}
            >
              <span className="block">{rangeLabel(level)}{unit}</span>
              <span className="block">{level === 'light' ? t.lightRoast : level === 'medium' ? t.mediumRoast : t.darkRoast}</span>
            </button>
          ))}
        </div>

        {/* Visual setting position slider track */}
        {(() => {
          const data = { min: grinder.floor, max: grinder.ceiling };
          const range = data.max - data.min;
          return (
            <div className="px-1 pt-1">
              <div className="flex items-center justify-between text-xs tabular-nums text-zinc-500 mb-1">
                <span>{formatSetting(grinder, data.min)}</span>
                <span>{formatSetting(grinder, data.max)}</span>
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
          <div className="flex items-center gap-1.5 text-xs italic pt-1 text-zinc-600 dark:text-zinc-400">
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
            className={`w-full min-h-11 px-2.5 rounded-lg border text-xs font-sans flex items-center justify-between transition-all cursor-pointer ${
              'bg-white hover:bg-zinc-100 text-zinc-700 border-zinc-300 shadow-sm dark:bg-zinc-800/80 dark:hover:bg-zinc-800 dark:text-zinc-300 dark:border-zinc-700/60 dark:shadow-none'
            }`}
          >
            <span className="font-semibold text-amber-700 dark:text-amber-400">
              {lang === 'hu' ? 'Honest Coffee Guide (Mind a 13 módszer)' : 'Honest Coffee Guide (All 13 Methods)'}
            </span>
            <span className="text-xs opacity-75">{showAllMethods ? '▲' : '▼'}</span>
          </button>

          {showAllMethods && (
            <div className={`mt-2 rounded-lg border overflow-hidden text-xs tabular-nums ${
              'bg-white border-zinc-200 shadow-sm dark:bg-zinc-950/40 dark:border-zinc-800 dark:shadow-none'
            }`}>
              <div className={`grid grid-cols-5 p-2 font-semibold border-b ${
                'bg-zinc-100 border-zinc-200 text-zinc-700 dark:bg-zinc-900 dark:border-zinc-800 dark:text-zinc-300'
              }`}>
                <span className="col-span-2">{lang === 'hu' ? 'Módszer' : 'Brew Method'}</span>
                <span className="text-center text-amber-700 dark:text-amber-400">{lang === 'hu' ? 'Világos (1/3)' : 'Light (1/3)'}</span>
                <span className="text-center text-amber-800 dark:text-amber-500">{lang === 'hu' ? 'Közepes (2/3)' : 'Med (2/3)'}</span>
                <span className="text-center text-amber-900 dark:text-amber-600">{lang === 'hu' ? 'Sötét (3/3)' : 'Dark (3/3)'}</span>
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
                        'text-zinc-800 dark:text-zinc-300'
                      }`}
                    >
                      <div className="col-span-2">
                        <span className="font-semibold block">{lang === 'hu' ? m.nameHu : m.nameEn}</span>
                        <span className="text-xs text-zinc-500">({formatRange(grinder, lo, hi)})</span>
                      </div>
                      <span className="text-center font-bold text-amber-700 dark:text-amber-400">
                        {formatRange(grinder, l.min, l.max)}
                      </span>
                      <span className="text-center font-bold text-amber-800 dark:text-amber-500">
                        {formatRange(grinder, med.min, med.max)}
                      </span>
                      <span className="text-center font-bold text-amber-900 dark:text-amber-600">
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
