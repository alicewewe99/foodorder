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

  for (const cat of MEAL_CATEGORIES) {
    const {key, dietKeys} = cat;
    const entry =
      obj && obj[key] && typeof obj[key] === 'object'
        ? (obj[key] as Record<string, unknown>)
        : null;
    if (entry) {
      const normalized = {
        regular: Math.max(0, Number(entry.regular) || 0),
        minced: Math.max(0, Number(entry.minced) || 0),
        semiLiquid: Math.max(0, Number(entry.semiLiquid) || 0),
        veg: Math.max(0, Number(entry.veg) || 0),
      };
      // Fold disallowed diet counts into regular so older drafts never lose total portions
      for (const dietKey of ['minced', 'semiLiquid', 'veg'] as const) {
        if (!dietKeys.includes(dietKey) && normalized[dietKey] > 0) {
          normalized.regular += normalized[dietKey];
          normalized[dietKey] = 0;
        }
      }
      result[key] = normalized;
    } else if (legacyTotals && legacyTotals[key]) {
      result[key] = createEmptyBreakdown(Number(legacyTotals[key]) || 0);
    }
  }
  return result;
}

function formatNumberedList(raw: string): string[] {
  return raw
    .split(/[\r\n、,，；;]+/)
    .map((item) => item.trim().replace(/^\d+[.、．)\]]\s*/, '').trim())
    .filter(Boolean);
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

  const restItems = formatNumberedList(data.restList);
  if (restItems.length > 0) {
    lines.push('💤請假:');
    restItems.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item}`);
    });
    lines.push('');
  }

  const halfItems = formatNumberedList(data.halfList);
  if (halfItems.length > 0) {
    lines.push('☀️半天:');
    halfItems.forEach((item, idx) => {
      lines.push(`${idx + 1}. ${item}`);
    });
    lines.push('');
  }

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
    const allowedItems = MEAL_DIET_ITEMS.filter((item) =>
      cat.dietKeys.includes(item.key),
    );
    const catCount = b
      ? allowedItems.reduce((sum, item) => sum + Math.max(0, b[item.key] || 0), 0)
      : Math.max(0, data[cat.key] || 0);
    grandTotal += catCount;

    if (b) {
      for (const item of allowedItems) {
        dietTotals[item.key] += Math.max(0, b[item.key] || 0);
      }

      const subParts = allowedItems
        .filter((item) => (b[item.key] || 0) > 0)
        .map((item) => `${item.label}${b[item.key]}份`);
      if (subParts.length > 0) {
        lines.push(`${cat.emoji}${cat.label}: ${catCount} 份 (${subParts.join(' ')})`);
      } else {
        lines.push(`${cat.emoji}${cat.label}: 0 份`);
      }
    } else {
      lines.push(`${cat.emoji}${cat.label}: ${catCount} 份`);
    }
  }

  const dietSummary = MEAL_DIET_ITEMS.map(
    (item) => `${item.label} ${dietTotals[item.key]} 份`,
  ).join(' · ');

  lines.push(`🍱便當總數：${grandTotal} 份`);
  lines.push(dietSummary);

  return lines.join('\n');
}
