export interface LastSetup {
  brewer: string;
  recipe: string;
  coffee: string;
  water: string;
  ratio: number;
  cups: number;
}

const isAmount = (v: unknown) => typeof v === 'string' && v.length <= 7 && Number.isFinite(Number(v));

export function parseLastSetup(raw: string | null): LastSetup | null {
  try {
    const s = JSON.parse(raw ?? 'null');
    if (!s || typeof s.brewer !== 'string' || typeof s.recipe !== 'string') return null;
    if (!isAmount(s.coffee) || !isAmount(s.water) || !(Number(s.coffee) > 0) || !(s.ratio > 0) || !Number.isFinite(s.cups)) return null;
    return { brewer: s.brewer, recipe: s.recipe, coffee: s.coffee, water: s.water, ratio: s.ratio, cups: s.cups };
  } catch {
    return null;
  }
}

export const isEvening = (hour: number) => hour >= 19;
