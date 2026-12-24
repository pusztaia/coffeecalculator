import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import type { Recipe, ThemeColor, RoastLevel } from '../types/coffee';
import { TRANSLATIONS } from '../data/translations';
import { getTempDisplay, scaleGrams } from '../data/brewers';
import { sounds } from '../utils/audio';
import { useModal } from '../utils/useModal';
import { restoreTimer } from '../utils/timerState';
import { connectScale, getScaleWeight, scaleSupported, subscribeScale, tareScale } from '../utils/scale';
import confetti from 'canvas-confetti';
import { Play, Pause, RotateCcw, SkipForward, SkipBack, X, CheckCircle2, Clock, Droplet, Volume2, VolumeX, Bluetooth } from 'lucide-react';

interface BrewTimerModalProps {
  recipe: Recipe;
  coffeeGrams: number;
  waterGrams: number;
  roastLevel: RoastLevel;
  themeColor: ThemeColor;
  lang: 'hu' | 'en';
  onClose: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  viewOnly?: boolean;
}

export const BrewTimerModal: React.FC<BrewTimerModalProps> = ({
  recipe,
  coffeeGrams: dialedCoffee,
  waterGrams: dialedWater,
  roastLevel,
  themeColor,
  lang,
  onClose,
  soundEnabled,
  onToggleSound,
  viewOnly = false,
}) => {
  const t = TRANSLATIONS[lang];
  const dialogRef = useModal(onClose);
  const totalBrewSec = recipe.brewTimeSec || 180;
  const storeKey = `coffeecalc-timer-${recipe.id}`;
  const [saved] = useState(() => {
    try {
      return restoreTimer(localStorage.getItem(storeKey), totalBrewSec, Date.now());
    } catch {
      return { start: 0, elapsed: 0 };
    }
  });
  const doseKey = `coffeecalc-dose-${recipe.id}`;
  const [dose, setDose] = useState<{ coffee: number; water: number } | null>(() => {
    if (!saved.start && !saved.elapsed) return null;
    try {
      return JSON.parse(localStorage.getItem(doseKey) ?? 'null');
    } catch {
      return null;
    }
  });
  const coffeeGrams = dose?.coffee ?? dialedCoffee;
  const waterGrams = dose?.water ?? dialedWater;
  const [elapsedSec, setElapsedSec] = useState(saved.elapsed);
  const [isRunning, setIsRunning] = useState(saved.start > 0);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [isActiveTimer, setIsActiveTimer] = useState(!viewOnly || saved.elapsed > 0 || saved.start > 0);

  const startRef = useRef(saved.start); // wall-clock start, so the timer stays right when the tab is throttled

  const scaleWeight = useSyncExternalStore(subscribeScale, getScaleWeight);
  const [scaleError, setScaleError] = useState('');

  const handleConnectScale = async () => {
    setScaleError('');
    try {
      await connectScale();
    } catch (error) {
      setScaleError(String(error));
    }
  };

  const isColdBrew = recipe.id.includes('cold-brew');
  const tempDisplay = getTempDisplay(roastLevel, isColdBrew, lang);

  const TEMP_RE = /~?85°C|80-85°C|~?90°C|~?92°C|~?95°C|~?98°C/g;
  // No thermometer: boil, then let the kettle cool for roughly this long (thin-walled kettle, ~0.5–1 L)
  const waitSec = isColdBrew ? '' : roastLevel === 'light' ? '15–30' : roastLevel === 'medium' ? '45–60' : '90–120';
  const tempHint = waitSec
    ? (lang === 'hu' ? ` (forrald fel, majd várj kb. ${waitSec} mp-et)` : ` (boil, then wait about ${waitSec} s)`)
    : '';

  // Scale any recipe steps dynamically according to the user's dialed coffee and water grams
  const steps = recipe.steps.map((st) => {
    const waterTarget = st.waterTarget && recipe.defaultWater
      ? Math.round(waterGrams * (st.waterTarget / recipe.defaultWater))
      : st.waterTarget;
    const titleHu = scaleGrams(st.titleHu, recipe, coffeeGrams, waterGrams);
    const titleEn = scaleGrams(st.titleEn, recipe, coffeeGrams, waterGrams);
    const descHu = scaleGrams(st.descHu, recipe, coffeeGrams, waterGrams).replace(TEMP_RE, tempDisplay);
    const descEn = scaleGrams(st.descEn, recipe, coffeeGrams, waterGrams).replace(TEMP_RE, tempDisplay);

    return {
      ...st,
      waterTarget,
      titleHu,
      titleEn,
      descHu,
      descEn,
    };
  });

  // Track active step based on elapsed seconds
  useEffect(() => {
    if (steps.length === 0) return;
    let activeIdx = 0;
    for (let i = 0; i < steps.length; i++) {
      if (elapsedSec >= steps[i].timeSec) {
        activeIdx = i;
      }
    }
    if (activeIdx !== currentStepIndex) {
      setCurrentStepIndex(activeIdx);
      sounds.playStepChime();
    }

    if (elapsedSec >= totalBrewSec && !isFinished) {
      setIsFinished(true);
      setIsRunning(false);
      sounds.playSuccessFanfare();
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        disableForReducedMotion: true,
      });
    }
  }, [elapsedSec, steps, currentStepIndex, totalBrewSec, isFinished]);

  // Timer interval
  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - startRef.current) / 1000));
    }, 250);
    return () => clearInterval(id);
  }, [isRunning]);

  useEffect(() => {
    try {
      if (isRunning) localStorage.setItem(storeKey, String(startRef.current));
      else if (elapsedSec > 0 && elapsedSec < totalBrewSec) localStorage.setItem(storeKey, String(-elapsedSec));
      else localStorage.removeItem(storeKey);
      if (localStorage.getItem(storeKey)) localStorage.setItem(doseKey, JSON.stringify({ coffee: coffeeGrams, water: waterGrams }));
      else localStorage.removeItem(doseKey);
    } catch {
      return;
    }
  }, [isRunning, elapsedSec, totalBrewSec, storeKey, doseKey, coffeeGrams, waterGrams]);

  useEffect(() => {
    if (!isRunning || !('wakeLock' in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let done = false;
    const acquire = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const next = await navigator.wakeLock.request('screen');
        if (done) await next.release();
        else lock = next;
      } catch {
        // low battery or blocked: the timer still runs
      }
    };
    void acquire();
    document.addEventListener('visibilitychange', acquire);
    return () => {
      done = true;
      document.removeEventListener('visibilitychange', acquire);
      void lock?.release();
    };
  }, [isRunning]);

  const seek = (sec: number) => {
    startRef.current = Date.now() - sec * 1000;
    setElapsedSec(sec);
  };

  const toggleRun = () => {
    sounds.playKeyClick();
    if (isFinished) {
      tareScale();
      seek(0);
      setIsFinished(false);
      setCurrentStepIndex(0);
      setIsRunning(true);
    } else {
      if (!isRunning && elapsedSec === 0) tareScale();
      if (!isRunning) seek(elapsedSec);
      setIsRunning(!isRunning);
    }
  };

  const handleReset = () => {
    sounds.playKeyClick();
    setIsRunning(false);
    setElapsedSec(0);
    setCurrentStepIndex(0);
    setIsFinished(false);
    setDose(null);
  };

  const handleNextStep = () => {
    sounds.playKeyClick();
    if (currentStepIndex < steps.length - 1) {
      const nextIdx = currentStepIndex + 1;
      setCurrentStepIndex(nextIdx);
      seek(steps[nextIdx].timeSec);
    }
  };

  const handlePrevStep = () => {
    sounds.playKeyClick();
    if (currentStepIndex > 0) {
      const prevIdx = currentStepIndex - 1;
      setCurrentStepIndex(prevIdx);
      seek(steps[prevIdx].timeSec);
      setIsFinished(false);
    }
  };

  // Format seconds to mm:ss or hh:mm:ss for long steeping (cold brew)
  const formatTime = (totalSeconds: number) => {
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    if (hrs > 0) {
      return `${hrs}h ${String(mins).padStart(2, '0')}m ${String(secs).padStart(2, '0')}s`;
    }
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const currentStep = steps[currentStepIndex] || steps[0];
  const stepEndSec = steps[currentStepIndex + 1]?.timeSec ?? totalBrewSec;
  const stepElapsedSec = Math.max(0, elapsedSec - currentStep.timeSec);

  const getThemeText = () => {
    switch (themeColor) {
      case 'amber': return 'text-amber-700 dark:text-amber-400 dark:[text-shadow:0_0_15px_rgba(245,158,11,0.6)]';
      case 'emerald': return 'text-emerald-700 dark:text-emerald-400 dark:[text-shadow:0_0_15px_rgba(16,185,129,0.6)]';
      case 'white': default: return 'text-zinc-900 dark:text-zinc-100 dark:[text-shadow:0_0_15px_rgba(255,255,255,0.4)]';
    }
  };

  const getProgressBarClass = () => {
    switch (themeColor) {
      case 'amber': return 'bg-amber-500';
      case 'emerald': return 'bg-emerald-500';
      case 'white': default: return 'bg-zinc-800 dark:bg-zinc-100';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-white dark:bg-zinc-950">
      {isActiveTimer && elapsedSec > 0 && (
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 bg-sky-500/15 border-t-2 border-sky-500/40 transition-[height] duration-1000 ease-linear pointer-events-none"
          style={{ height: `${totalBrewSec > 0 ? Math.min(100, (elapsedSec / totalBrewSec) * 100) : 0}%` }}
        />
      )}
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={lang === 'hu' ? recipe.nameHu : recipe.nameEn} tabIndex={-1} className="full outline-none w-full max-w-lg h-full flex flex-col gap-3 relative overflow-y-auto px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-[max(0.75rem,env(safe-area-inset-bottom))] *:shrink-0">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-200 dark:border-zinc-900">
          <div className="flex-1 min-w-40">
            <span className="text-xs tabular-nums tracking-widest text-zinc-500 uppercase block">
              {lang === 'hu' ? recipe.creatorHu : recipe.creatorEn}
            </span>
            <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {lang === 'hu' ? recipe.nameHu : recipe.nameEn}
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? t.soundOn : t.soundOff}
              title={soundEnabled ? t.soundOn : t.soundOff}
              className="min-h-11 min-w-11 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4 text-emerald-500" /> : <VolumeX className="w-4 h-4 text-zinc-400" />}
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className="min-h-11 min-w-11 flex items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-200 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scaled dose summary badge */}
        <div className="flex items-center justify-between bg-zinc-100 dark:bg-zinc-900/70 border border-zinc-200 dark:border-zinc-800/80 px-4 py-2 rounded-xl text-xs tabular-nums text-zinc-700 dark:text-zinc-300">
          <div>
            <span className="text-zinc-500">{t.coffee}: </span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">{coffeeGrams}g</span>
          </div>
          <div>
            <span className="text-zinc-500">{t.water}: </span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">{waterGrams}g</span>
          </div>
          <div>
            <span className="text-zinc-500">{t.ratio}: </span>
            <span className="font-bold text-zinc-900 dark:text-zinc-100">1:{(waterGrams / (coffeeGrams || 1)).toFixed(1)}</span>
          </div>
        </div>

        {scaleSupported() && (
          scaleWeight === null ? (
            <button
              type="button"
              onClick={handleConnectScale}
              className="flex items-center justify-center gap-2 min-h-11 px-4 rounded-xl border text-xs tabular-nums cursor-pointer active:scale-95 transition-all border-zinc-200 bg-zinc-100 text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300"
            >
              <Bluetooth className="w-4 h-4" aria-hidden="true" />
              {lang === 'hu' ? 'Mérleg csatlakoztatása' : 'Connect scale'}
            </button>
          ) : (
            <div className="flex items-baseline justify-center gap-2 min-h-11 px-4 py-2 rounded-xl border tabular-nums border-zinc-200 bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-900/60">
              <span className="text-xs text-zinc-500">{lang === 'hu' ? 'Mérleg' : 'Scale'}</span>
              <span className={`text-2xl font-bold ${getThemeText()}`}>{scaleWeight.toFixed(1)}g</span>
              {isActiveTimer && !!currentStep.waterTarget && (
                <span className="text-sm text-zinc-500">/ {currentStep.waterTarget}g</span>
              )}
            </div>
          )
        )}

        {scaleError && scaleWeight === null && (
          <p role="alert" className="-mt-3 text-xs tabular-nums text-red-500 break-words">{scaleError}</p>
        )}

        {/* Big Digital Scale Chronometer or All Steps List */}
        {!isActiveTimer ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between text-xs tabular-nums pb-1 border-b border-zinc-200 text-zinc-600 dark:border-zinc-800/40 dark:text-zinc-400">
              <span className="font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                {lang === 'hu' ? 'Elkészítés Lépései' : 'Brewing Steps'} ({steps.length})
              </span>
              <span>{!recipe.ownWaterTemp && (lang === 'hu' ? `Vízhőfok: ${tempDisplay}${tempHint}` : `Water: ${tempDisplay}${tempHint}`)}</span>
            </div>

            <div className="flex flex-col gap-2.5">
              {steps.map((st, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 p-3.5 flex flex-col gap-1.5"
                >
                  <div className="flex items-center justify-between text-xs tabular-nums">
                    <span className="text-amber-800 dark:text-amber-400 font-bold uppercase tracking-wider">
                      {t.step} {idx + 1}
                    </span>
                    <span className="text-zinc-500">
                      {idx < steps.length - 1
                        ? `${formatTime(st.timeSec)} - ${formatTime(steps[idx + 1].timeSec)} (${formatTime(steps[idx + 1].timeSec - st.timeSec)})`
                        : `@${formatTime(st.timeSec)}`}
                    </span>
                  </div>

                  <h4 className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100">
                    {lang === 'hu' ? st.titleHu : st.titleEn}
                  </h4>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {lang === 'hu' ? st.descHu : st.descEn}
                  </p>

                  {!!st.waterTarget && (
                    <div className="mt-1 flex items-center gap-1.5 text-xs tabular-nums font-medium p-1.5 rounded-lg text-blue-700 bg-blue-50 border border-blue-200 dark:text-blue-400 dark:bg-blue-950/30 dark:border-blue-900/50">
                      <span className="flex items-center gap-1.5"><Droplet className="w-3.5 h-3.5" aria-hidden="true" />{t.water}: {st.waterTarget}g {lang === 'hu' ? 'cél' : 'target'}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {/* Big Start button inside view-only modal */}
            <button
              type="button"
              disabled={coffeeGrams <= 0}
              onClick={() => {
                sounds.playKeyClick();
                setIsActiveTimer(true);
                tareScale();
                seek(0);
                setIsRunning(true);
              }}
              className="cta disabled:opacity-40 w-full mt-1 min-h-14 px-4 rounded-full font-bold text-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>{t.startTimer}</span>
            </button>
          </div>
        ) : (
          <>
            <div className="flex flex-col items-center justify-center py-4 tabular-nums">
              <div className="flex items-center gap-2 text-xs text-zinc-500 mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>{lang === 'hu' ? 'LÉPÉS' : 'STEP'}: {formatTime(stepEndSec - currentStep.timeSec)} · {lang === 'hu' ? 'ÖSSZ' : 'TOTAL'}: {formatTime(elapsedSec)} / {formatTime(totalBrewSec)}</span>
              </div>

              <div className={`text-8xl font-bold tracking-tighter tabular-nums py-2 ${getThemeText()}`}>
                {formatTime(stepElapsedSec)}
              </div>

              {totalBrewSec >= 3600 && isRunning && (
                <div className="text-xs text-zinc-500 mt-0.5">
                  {lang === 'hu' ? 'Várható befejezés: ~' : 'Estimated completion: ~'}
                  {new Date(Date.now() + (totalBrewSec - elapsedSec) * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              )}

              <div className="w-full flex gap-1 mt-3" role="progressbar" aria-valuemin={0} aria-valuemax={totalBrewSec} aria-valuenow={Math.min(elapsedSec, totalBrewSec)}>
                {steps.map((st, idx) => {
                  const end = steps[idx + 1]?.timeSec ?? totalBrewSec;
                  const duration = end - st.timeSec;
                  const filled = duration > 0 ? Math.min(100, Math.max(0, ((elapsedSec - st.timeSec) / duration) * 100)) : elapsedSec >= st.timeSec ? 100 : 0;
                  return (
                    <div
                      key={idx}
                      title={`${lang === 'hu' ? st.titleHu : st.titleEn} · ${formatTime(duration)}`}
                      className="h-2 min-w-1.5 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-800"
                      style={{ flex: `${Math.max(duration, 1)} 1 0` }}
                    >
                      <div className={`h-full ${getProgressBarClass()}`} style={{ width: `${filled}%` }} />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Step Guide Card */}
            {currentStep && (
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between text-sm tabular-nums">
                  <span className="text-amber-800 dark:text-amber-400 font-semibold uppercase tracking-wider">
                    {t.step} {currentStepIndex + 1} / {steps.length}
                  </span>
                  <span className="text-zinc-500">
                    @{formatTime(currentStep.timeSec)}
                  </span>
                </div>

                <h4 className="text-xl sm:text-2xl font-bold leading-tight text-zinc-900 dark:text-zinc-100">
                  {lang === 'hu' ? currentStep.titleHu : currentStep.titleEn}
                </h4>

                <p className="text-base sm:text-lg text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  {lang === 'hu' ? currentStep.descHu : currentStep.descEn}
                </p>

                {!!currentStep.waterTarget && (
                  <div className="mt-1 flex items-center gap-1.5 text-sm sm:text-base tabular-nums font-medium p-2.5 rounded-lg text-blue-700 bg-blue-50 border border-blue-200 dark:text-blue-400 dark:bg-blue-950/30 dark:border-blue-900/50">
                    <span className="flex items-center gap-1.5"><Droplet className="w-3.5 h-3.5" aria-hidden="true" />{t.water}: {currentStep.waterTarget}g {lang === 'hu' ? 'cél' : 'target'}</span>
                  </div>
                )}
              </div>
            )}

            {/* Completion Message */}
            {isFinished && (
              <div className="flex items-center gap-3 p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-800/60 text-emerald-300 text-sm">
                <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
                <span className="font-medium">{t.brewFinished}</span>
              </div>
            )}

            {/* Control Action Buttons */}
            <div className="grid grid-cols-4 gap-2 pt-2 mt-auto">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={currentStepIndex === 0}
                className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 active:scale-95 transition-all cursor-pointer"
                title={t.previousStep}
              >
                <SkipBack className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={toggleRun}
                className={`col-span-2 py-3 px-4 rounded-full tabular-nums font-bold text-base flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer ${
                  isRunning
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'cta'
                }`}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-5 h-5" />
                    <span>{t.pause}</span>
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5 fill-current" />
                    <span>{elapsedSec > 0 ? t.resume : lang === 'hu' ? 'Indítás' : 'Start'}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleNextStep}
                disabled={currentStepIndex === steps.length - 1}
                className="p-3 rounded-2xl bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 disabled:opacity-30 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-700 dark:text-zinc-300 active:scale-95 transition-all cursor-pointer"
                title={t.nextStep}
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>
          </>
        )}

        {/* Reset & Dismiss button */}
        <div className="flex items-center justify-between text-xs tabular-nums text-zinc-500 pt-1">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 hover:text-zinc-700 dark:hover:text-zinc-300 min-h-11 px-2 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{t.reset}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="hover:text-zinc-700 dark:hover:text-zinc-300 min-h-11 px-2 transition-colors"
          >
            {t.close}
          </button>
        </div>
      </div>
    </div>
  );
};
