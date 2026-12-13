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

  const s1 = Math.max(0, data.mealStd || 0);
  const s2 = Math.max(0, data.meal116 || 0);
  const s3 = Math.max(0, data.mealDem || 0);
  const s4 = Math.max(0, data.mealTrial || 0);
  const total = s1 + s2 + s3 + s4;

  lines.push(`🍱病房:${s1} 👵🏻社區:${s2} 🍙刷卡:${s3} 🌟試行:${s4}`);
  lines.push(`✨總計:${total} 份`);

  return lines.join('\n');
}
