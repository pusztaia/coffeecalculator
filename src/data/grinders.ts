import type { RoastLevel } from '../types/coffee';

export type GrinderId =
  | 'timemore-c2'
  | 'comandante-c40'
  | '1zpresso-jx'
  | '1zpresso-jx-pro'
  | '1zpresso-k-plus'
  | '1zpresso-k-ultra'
  | 'df64v2';

export interface BrewMethod {
  id: string;
  nameEn: string;
  nameHu: string;
}

export const BREW_METHODS: BrewMethod[] = [
  { id: 'turkish', nameEn: 'Turkish', nameHu: 'Török kávé' },
  { id: 'espresso', nameEn: 'Espresso', nameHu: 'Eszpresszó' },
  { id: 'v60', nameEn: 'V60', nameHu: 'Hario V60' },
  { id: 'aeropress', nameEn: 'Aeropress', nameHu: 'AeroPress' },
  { id: 'moka-pot', nameEn: 'Moka Pot', nameHu: 'Kotyogós (Moka Pot)' },
  { id: 'pour-over', nameEn: 'Pour Over', nameHu: 'Pour Over' },
  { id: 'siphon', nameEn: 'Siphon', nameHu: 'Szifon' },
  { id: 'filter-machine', nameEn: 'Filter Coffee Machine', nameHu: 'Filter kávéfőző gép' },
  { id: 'french-press', nameEn: 'French Press', nameHu: 'French Press' },
  { id: 'cupping', nameEn: 'Cupping', nameHu: 'Cupping (Kóstolás)' },
  { id: 'cold-brew', nameEn: 'Cold Brew', nameHu: 'Cold Brew' },
  { id: 'cold-drip', nameEn: 'Cold Drip', nameHu: 'Cold Drip' },
  { id: 'steep-release', nameEn: 'Steep-and-release', nameHu: 'Steep-and-release' },
];

interface Text {
  en: string;
  hu: string;
}

export interface Grinder {
  id: GrinderId;
  name: string;
  short: string;
  dial?: { numbers: number; ticks: number };
  unit?: Text;
  hint?: Text;
  rpm?: { min: number; max: number; byRoast: Record<RoastLevel, number>; low: Text; high: Text };
  protectBurrs: boolean;
  floor: number;
  ceiling: number;
  ranges: Record<string, [number, number]>;
}

// Settings are stored as a total click count from zero. 1Zpresso dials are written rotation.number.tick.
export const parseDial = (text: string, dial: { numbers: number; ticks: number }) => {
  const [rotation = 0, number = 0, tick = 0] = text.split('.').map(Number);
  return (rotation * dial.numbers + number) * dial.ticks + tick;
};

export const formatSetting = (grinder: Grinder, position: number) => {
  if (!grinder.dial) return String(position);
  const { numbers, ticks } = grinder.dial;
  const perRotation = numbers * ticks;
  const rest = position % perRotation;
  return `${Math.floor(position / perRotation)}.${Math.floor(rest / ticks)}.${rest % ticks}`;
};

export const formatRange = (grinder: Grinder, min: number, max: number) =>
  min === max ? formatSetting(grinder, min) : `${formatSetting(grinder, min)}${grinder.dial ? ' – ' : '–'}${formatSetting(grinder, max)}`;

// Ranges per method, in BREW_METHODS order. Source: Honest Coffee Guide grind charts (starting points, not exact values).
const build = (
  id: GrinderId,
  name: string,
  short: string,
  table: string,
  options: Partial<Pick<Grinder, 'dial' | 'unit' | 'hint' | 'rpm'>> & { floor?: number } = {}
): Grinder => {
  const { dial, floor, ...extra } = options;
  const ranges: Record<string, [number, number]> = {};
  table.split(' ').forEach((pair, i) => {
    const [a, b] = pair.split('-').map((p) => (dial ? parseDial(p, dial) : Number(p)));
    ranges[BREW_METHODS[i].id] = [a, b];
  });
  const all = Object.values(ranges).flat();
  return {
    id,
    name,
    short,
    dial,
    ...extra,
    protectBurrs: floor !== undefined,
    floor: floor ?? Math.min(...all),
    ceiling: Math.max(...all),
    ranges,
  };
};

export const GRINDERS: Grinder[] = [
  build('timemore-c2', 'Timemore Chestnut C2', 'Timemore C2', '2-6 6-12 13-22 11-30 12-20 13-29 12-25 10-28 22-30 15-26 26-30 26-30 15-26', { floor: 6 }),
  build('comandante-c40', 'Comandante C40 MK4', 'Comandante C40', '2-8 7-13 15-25 12-35 14-24 16-34 14-29 12-33 26-40 17-31 30-40 31-40 17-30'),
  build('1zpresso-jx', '1Zpresso JX', 'JX', '0.1.2-0.8.0 0.6.2-1.4.0 1.5.0-2.5.2 1.2.0-3.5.1 1.3.1-2.4.1 1.5.1-3.4.1 1.4.0-2.9.1 1.1.1-3.3.1 2.5.2-4.0.0 1.7.1-3.1.1 2.9.2-4.0.0 3.0.2-4.0.0 1.6.2-3.0.1', { dial: { numbers: 10, ticks: 4 } }),
  build('1zpresso-jx-pro', '1Zpresso JX-Pro', 'JX-Pro', '0.2.1-1.2.0 1.0.0-2.0.3 2.2.0-3.8.1 1.7.2-5.0.0 1.9.3-3.6.0 2.2.2-5.0.0 2.0.2-4.3.2 1.6.2-4.9.0 3.7.3-5.0.0 2.5.1-4.6.1 4.3.3-5.0.0 4.5.0-5.0.0 2.4.3-4.5.0', { dial: { numbers: 10, ticks: 4 } }),
  build('1zpresso-k-plus', '1Zpresso K-Plus', 'K-Plus', '0.0.5-0.2.6 0.2.2-0.4.5 0.4.9-0.8.4 0.3.9-1.2.5 0.4.4-0.7.9 0.5.0-1.2.1 0.4.6-1.0.6 0.3.7-1.1.8 0.8.4-1.6.6 0.5.6-1.1.2 1.0.7-1.7.0 1.0.9-1.6.2 0.5.5-1.0.9', { dial: { numbers: 9, ticks: 10 } }),
  build('1zpresso-k-ultra', '1Zpresso K-Ultra', 'K-Ultra', '0.0.6-0.2.8 0.2.4-0.5 0.5.3-0.9.2 0.4.3-1 0.4.8-0.8.6 0.5.4-1 0.5-1 0.4-1 0.9.1-1 0.6.1-1 1-1 1-1 0.6-1', { dial: { numbers: 10, ticks: 10 } }),
  build(
    'df64v2',
    'DF64V2 (SSP Sweet Lab)',
    'DF64V2',
    '0-11 8-27 30-59 22-85 26-55 31-82 27-69 20-79 59-90 36-74 70-90 72-90 35-72',
    {
      unit: { en: 'steps', hu: 'lépés' },
      hint: { en: 'grind scale 0–90 + RPM 800–1800', hu: 'őrlési skála 0–90 + RPM 800–1800' },
      rpm: {
        min: 800,
        max: 1800,
        byRoast: { light: 900, medium: 1200, dark: 1400 },
        low: {
          en: '800–1000 RPM: fewer fines, higher clarity (light roasts, turbo shots).',
          hu: '800–1000 RPM: kevesebb por, nagyobb tisztaság (világos pörkölés, turbó shot).',
        },
        high: {
          en: '1200 RPM and above: more fines, more body, syrupy texture.',
          hu: '1200 RPM felett: több por, testesebb, szirupos állag.',
        },
      },
    }
  ),
];

export const getGrinder = (id: string) => GRINDERS.find((g) => g.id === id) ?? GRINDERS[0];

export const calculateThirds = (min: number, max: number, roast: RoastLevel = 'medium') => {
  const n = max - min + 1;
  if (n < 3) return { min, max, recommended: Math.round((min + max) / 2) };
  const p1 = Math.round(n / 3);
  const p2 = Math.round((2 * n) / 3);
  const lightMax = min + p1 - 1;
  const mediumMax = min + p2 - 1;

  const [lo, hi] =
    roast === 'light' ? [min, lightMax] : roast === 'medium' ? [lightMax + 1, mediumMax] : [mediumMax + 1, max];
  return { min: lo, max: hi, recommended: Math.round((lo + hi) / 2) };
};

export const getRpm = (grinder: Grinder, roast: RoastLevel) => grinder.rpm?.byRoast[roast];

export const unitLabel = (grinder: Grinder, lang: 'hu' | 'en', clicks: string) =>
  grinder.dial ? '' : ` ${grinder.unit?.[lang] ?? clicks}`;

export const methodIdForBrewer = (brewerId: string) => (brewerId === 'aeropress-inverted' ? 'aeropress' : brewerId);

export const getGrinderSetting = (grinder: Grinder, roast: RoastLevel, brewerId: string) => {
  const [min, max] = grinder.ranges[methodIdForBrewer(brewerId)];
  return calculateThirds(min, max, roast);
};

export const describeSetting = (
  grinder: Grinder,
  roast: RoastLevel,
  brewerId: string,
  lang: 'hu' | 'en'
) => {
  const method = BREW_METHODS.find((m) => m.id === methodIdForBrewer(brewerId))!;
  const { min, max } = getGrinderSetting(grinder, roast, brewerId);
  const unit = unitLabel(grinder, lang, lang === 'hu' ? 'klikk' : 'clicks');
  const rpm = getRpm(grinder, roast);
  const third = {
    hu: { light: 'Alsó harmad (Light)', medium: 'Középső harmad (Medium)', dark: 'Felső harmad (Dark)' },
    en: { light: 'Lower third (Light)', medium: 'Middle third (Medium)', dark: 'Upper third (Dark)' },
  }[lang][roast];
  return `${lang === 'hu' ? method.nameHu : method.nameEn}: ${formatRange(grinder, min, max)}${unit} (${third})${rpm ? `, ${rpm} RPM` : ''}`;
};
