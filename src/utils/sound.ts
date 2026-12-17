import {
  MEAL_CATEGORIES,
  MEAL_DIET_ITEMS,
  type MealBreakdown,
  type MealCategoryKey,
  type MealDetailsMap,
} from '../types/meal';

export function playForestChime(enabled = true) {
  if (!enabled) return;
  if (typeof navigator !== 'undefined' && navigator.vibrate) {
    navigator.vibrate([45, 30, 45]);
  }
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as {webkitAudioContext: typeof AudioContext}).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 587.33, 659.25, 783.99, 880.0];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.value = f;
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.09, ctx.currentTime + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.08 + 0.22);
      osc.start(ctx.currentTime + i * 0.08);
      osc.stop(ctx.currentTime + i * 0.08 + 0.24);
    });
  } catch {
    // Audio playback may be blocked prior to gesture or unsupported
  }
}

export function getTodayDateString(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function createEmptyBreakdown(regularCount = 0): MealBreakdown {
  return {
    regular: Math.max(0, regularCount),
    minced: 0,
    semiLiquid: 0,
    veg: 0,
  };
}

export function createEmptyMealDetails(): MealDetailsMap {
  return {
    mealStd: createEmptyBreakdown(),
    meal116: createEmptyBreakdown(),
    mealDem: createEmptyBreakdown(),
    mealTrial: createEmptyBreakdown(),
  };
}

export function sumBreakdown(b?: Partial<MealBreakdown>): number {
  if (!b) return 0;
  return (
    Math.max(0, b.regular || 0) +
    Math.max(0, b.minced || 0) +
    Math.max(0, b.semiLiquid || 0) +
    Math.max(0, b.veg || 0)
  );
}

export function normalizeMealDetails(
  rawDetails: unknown,
  legacyTotals?: Partial<Record<MealCategoryKey, number>>,
): MealDetailsMap {
  const result = createEmptyMealDetails();
  const obj =
    rawDetails && typeof rawDetails === 'object'
      ? (rawDetails as Record<string, unknown>)
      : null;

  for (const {key} of MEAL_CATEGORIES) {
    const entry =
      obj && obj[key] && typeof obj[key] === 'object'
        ? (obj[key] as Record<string, unknown>)
        : null;
    if (entry) {
      result[key] = {
        regular: Math.max(0, Number(entry.regular) || 0),
        minced: Math.max(0, Number(entry.minced) || 0),
        semiLiquid: Math.max(0, Number(entry.semiLiquid) || 0),
        veg: Math.max(0, Number(entry.veg) || 0),
      };
    } else if (legacyTotals && legacyTotals[key]) {
      result[key] = createEmptyBreakdown(Number(legacyTotals[key]) || 0);
    }
  }
  return result;
}

export function formatMealReportText(data: {
  date: string;
  listName: string;
  restList: string;
  halfList: string;
  vegList: string;
  remarks: string;
  mealStd: number;
  meal116: number;
  mealDem: number;
  mealTrial: number;
  mealDetails?: MealDetailsMap;
}): string {
  const week = ['日', '一', '二', '三', '四', '五', '六'];
  const lines: string[] = [];

  if (data.date) {
    const parts = data.date.split('-').map(Number);
    if (parts.length === 3 && !parts.some(Number.isNaN)) {
      const localDate = new Date(parts[0], parts[1] - 1, parts[2]);
      lines.push(`📅日期: ${data.date} (${week[localDate.getDay()]})`);
    }
  }
  if (data.listName.trim()) lines.push(`📋據點名單: ${data.listName.trim()}`);
  if (data.restList.trim()) lines.push(`💤請假: ${data.restList.trim()}`);
  if (data.halfList.trim()) lines.push(`☀️半天: ${data.halfList.trim()}`);
  if (data.vegList.trim()) lines.push(`🥗吃素: ${data.vegList.trim()}`);
  if (data.remarks.trim()) lines.push(`📝備註: ${data.remarks.trim()}`);

  const details = data.mealDetails;
  const dietTotals: MealBreakdown = {
    regular: 0,
    minced: 0,
    semiLiquid: 0,
    veg: 0,
  };

  let grandTotal = 0;

  for (const cat of MEAL_CATEGORIES) {
    const b = details?.[cat.key];
    const catCount = b ? sumBreakdown(b) : Math.max(0, data[cat.key] || 0);
    grandTotal += catCount;

    if (b) {
      dietTotals.regular += Math.max(0, b.regular || 0);
      dietTotals.minced += Math.max(0, b.minced || 0);
      dietTotals.semiLiquid += Math.max(0, b.semiLiquid || 0);
      dietTotals.veg += Math.max(0, b.veg || 0);

      const subParts = MEAL_DIET_ITEMS.filter((item) => (b[item.key] || 0) > 0).map(
        (item) => `${item.label}${b[item.key]}份`,
      );
      if (subParts.length > 0) {
        lines.push(`${cat.emoji}${cat.label}: ${catCount} 份 (${subParts.join(' ')})`);
      } else {
        lines.push(`${cat.emoji}${cat.label}: 0 份`);
      }
    } else {
      lines.push(`${cat.emoji}${cat.label}: ${catCount} 份`);
    }
  }

  if (grandTotal > 0 && details) {
    const dietSummary = MEAL_DIET_ITEMS.map(
      (item) => `${item.label}${dietTotals[item.key]}份`,
    ).join(' ');
    lines.push(`🍽️細項合計: ${dietSummary}`);
  }

  lines.push(`✨總計: ${grandTotal} 份`);

  return lines.join('\n');
}
