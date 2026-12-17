import {useEffect, useMemo, useState} from 'react';
import {History, Volume2, VolumeX} from 'lucide-react';
import {CustomModal, type ModalState} from './components/CustomModal';
import {HistoryModal} from './components/HistoryModal';
import {LinePreviewPanel} from './components/LinePreviewPanel';
import {MealFormPanel} from './components/MealFormPanel';
import {OfflineIndicator} from './components/OfflineIndicator';
import {PWAInstallButton} from './components/PWAInstallButton';
import {
  THEME_CONFIGS,
  type AnimalTheme,
  type LineStyle,
  type MealCategoryKey,
  type MealDietKey,
  type MealFormData,
  type SavedReportRecord,
} from './types/meal';
import {
  createEmptyMealDetails,
  formatMealReportText,
  getTodayDateString,
  normalizeMealDetails,
  playForestChime,
  sumBreakdown,
} from './utils/sound';

const DRAFT_STORAGE_KEY = 'jungle_meal_draft';
const LEGACY_DRAFT_KEY = 'mario_meal_draft';
const HISTORY_STORAGE_KEY = 'meal_report_history';

function createInitialFormData(): MealFormData {
  return {
    date: getTodayDateString(),
    listName: '',
    restList: '',
    halfList: '',
    vegList: '',
    remarks: '',
    mealStd: 0,
    meal116: 0,
    mealDem: 0,
    mealTrial: 0,
    mealDetails: createEmptyMealDetails(),
    img1: null,
    img2: null,
  };
}

export default function App() {
  const [animalTheme, setAnimalTheme] = useState<AnimalTheme>('candyMario');
  const [lineStyle, setLineStyle] = useState<LineStyle>('nature');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [mobileTab, setMobileTab] = useState<'form' | 'preview'>('form');
  const [historyOpen, setHistoryOpen] = useState(false);

  const [formData, setFormData] = useState<MealFormData>(createInitialFormData);
  const [historyRecords, setHistoryRecords] = useState<SavedReportRecord[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedReportRecord[]) : [];
    } catch {
      return [];
    }
  });

  const [clockText, setClockText] = useState('');
  const [msgTimestamp, setMsgTimestamp] = useState('下午 12:00');
  const [modal, setModal] = useState<ModalState>({
    open: false,
    icon: '🍬',
    title: '',
    message: '',
    isConfirm: false,
  });

  const theme = THEME_CONFIGS[animalTheme];

  useEffect(() => {
    document.body.style.backgroundColor = theme.bodyBg;
  }, [theme.bodyBg]);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setClockText(
        `${now.toLocaleDateString('zh-TW')} ${now.toLocaleTimeString('zh-TW', {
          hour12: false,
        })}`,
      );
      const hours = now.getHours();
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const period = hours >= 12 ? '下午' : '上午';
      const displayHour = hours % 12 === 0 ? 12 : hours % 12;
      setMsgTimestamp(`${period} ${displayHour}:${minutes}`);
    };
    updateClock();
    const timer = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const totalMeals = useMemo(() => {
    return (
      Math.max(0, formData.mealStd || 0) +
      Math.max(0, formData.meal116 || 0) +
      Math.max(0, formData.mealDem || 0) +
      Math.max(0, formData.mealTrial || 0)
    );
  }, [formData.mealStd, formData.meal116, formData.mealDem, formData.mealTrial]);

  const reportText = useMemo(() => formatMealReportText(formData), [formData]);

  const showNotice = (icon: string, title: string, message: string) => {
    setModal({open: true, icon, title, message, isConfirm: false});
  };

  const handleThemeChange = (nextTheme: AnimalTheme) => {
    playForestChime(soundEnabled);
    setAnimalTheme(nextTheme);
  };

  const handleLineStyleChange = (nextStyle: LineStyle) => {
    playForestChime(soundEnabled);
    setLineStyle(nextStyle);
  };

  const handleUpdateField = <K extends keyof MealFormData>(
    key: K,
    value: MealFormData[K],
  ) => {
    setFormData((prev) => ({...prev, [key]: value}));
  };

  const handleUpdateMealDetail = (
    category: MealCategoryKey,
    diet: MealDietKey,
    value: number,
  ) => {
    setFormData((prev) => {
      const nextCategory = {
        ...prev.mealDetails[category],
        [diet]: Math.max(0, value),
      };
      const nextDetails = {
        ...prev.mealDetails,
        [category]: nextCategory,
      };
      return {
        ...prev,
        mealDetails: nextDetails,
        [category]: sumBreakdown(nextCategory),
      };
    });
  };

  const handleImageUpload = (slot: 'img1' | 'img2', file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = typeof e.target?.result === 'string' ? e.target.result : null;
      handleUpdateField(slot, result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDraft = () => {
    const payload = {
      date: formData.date,
      l: formData.listName,
      r: formData.restList,
      h: formData.halfList,
      v: formData.vegList,
      n: formData.remarks,
      s1: formData.mealStd,
      s2: formData.meal116,
      s3: formData.mealDem,
      s4: formData.mealTrial,
      details: formData.mealDetails,
    };
    localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));

    const newRecord: SavedReportRecord = {
      id: `${Date.now()}`,
      savedAt: new Date().toISOString(),
      theme: animalTheme,
      data: {
        date: formData.date,
        listName: formData.listName,
        restList: formData.restList,
        halfList: formData.halfList,
        vegList: formData.vegList,
        remarks: formData.remarks,
        mealStd: formData.mealStd,
        meal116: formData.meal116,
        mealDem: formData.mealDem,
        mealTrial: formData.mealTrial,
        mealDetails: formData.mealDetails,
      },
    };
    const nextHistory = [newRecord, ...historyRecords].slice(0, 30);
    setHistoryRecords(nextHistory);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(nextHistory));

    playForestChime(soundEnabled);
    showNotice(
      '💾',
      '手札已儲存',
      '目前的文字與餐點數量已儲存在本機瀏覽器與歷史手札中，離線也可隨時查閱！',
    );
  };

  const handleLoadDraft = () => {
    const raw =
      localStorage.getItem(DRAFT_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_DRAFT_KEY);
    if (!raw) {
      showNotice(
        '🍃',
        '找不到手札草稿',
        '目前這台裝置尚未儲存任何餐點草稿紀錄喔！',
      );
      return;
    }
    try {
      const d = JSON.parse(raw) as Record<string, unknown>;
      const legacyTotals = {
        mealStd: Math.max(0, Number(d.s1) || 0),
        meal116: Math.max(0, Number(d.s2) || 0),
        mealDem: Math.max(0, Number(d.s3) || 0),
        mealTrial: Math.max(0, Number(d.s4) || 0),
      };
      const restoredDetails = normalizeMealDetails(d.details, legacyTotals);
      setFormData((prev) => ({
        ...prev,
        date: typeof d.date === 'string' ? d.date : prev.date,
        listName: typeof d.l === 'string' ? d.l : '',
        restList: typeof d.r === 'string' ? d.r : '',
        halfList: typeof d.h === 'string' ? d.h : '',
        vegList: typeof d.v === 'string' ? d.v : '',
        remarks: typeof d.n === 'string' ? d.n : '',
        mealDetails: restoredDetails,
        mealStd: sumBreakdown(restoredDetails.mealStd),
        meal116: sumBreakdown(restoredDetails.meal116),
        mealDem: sumBreakdown(restoredDetails.mealDem),
        mealTrial: sumBreakdown(restoredDetails.mealTrial),
      }));
      playForestChime(soundEnabled);
      showNotice('📂', '手札載入成功', '已成功還原上次儲存的餐點紀錄內容！');
    } catch {
      showNotice('⚠️', '載入失敗', '草稿資料格式異常，無法解析。');
    }
  };

  const handleConfirmClear = () => {
    setModal({
      open: true,
      icon: '🗑️',
      title: '清空手札欄位？',
      message:
        '確定要清除目前填寫的所有名單、數量與照片嗎？（不會刪除已儲存的本機手札與歷史紀錄）',
      isConfirm: true,
      confirmLabel: '確定清空',
      onConfirm: () => {
        setFormData(createInitialFormData());
        playForestChime(soundEnabled);
      },
    });
  };

  const handleCopyText = async () => {
    playForestChime(soundEnabled);
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(reportText);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = reportText;
        textArea.style.position = 'fixed';
        textArea.style.left = '-9999px';
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
      }
      showNotice(
        '🌿',
        '複製成功',
        '餐點回報文字已複製到剪貼簿，現在可以直接到 LINE 貼上發送囉！',
      );
    } catch {
      showNotice(
        '⚠️',
        '複製失敗',
        '瀏覽器限制自動複製，請手動選取預覽框內的文字進行複製。',
      );
    }
  };

  const handleLoadHistoryRecord = (record: SavedReportRecord) => {
    const restoredDetails = normalizeMealDetails(record.data.mealDetails, {
      mealStd: record.data.mealStd,
      meal116: record.data.meal116,
      mealDem: record.data.mealDem,
      mealTrial: record.data.mealTrial,
    });
    setAnimalTheme(record.theme);
    setFormData((prev) => ({
      ...prev,
      ...record.data,
      mealDetails: restoredDetails,
      mealStd: sumBreakdown(restoredDetails.mealStd),
      meal116: sumBreakdown(restoredDetails.meal116),
      mealDem: sumBreakdown(restoredDetails.mealDem),
      mealTrial: sumBreakdown(restoredDetails.mealTrial),
    }));
    setHistoryOpen(false);
    playForestChime(soundEnabled);
    showNotice(
      '📂',
      '已還原歷史紀錄',
      `已載入 ${record.data.date || '該筆'} 的餐點份數資料。`,
    );
  };

  const handleDeleteHistoryRecord = (id: string) => {
    const next = historyRecords.filter((r) => r.id !== id);
    setHistoryRecords(next);
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(next));
  };

  return (
    <div className="min-h-screen relative p-3 sm:p-5 md:p-6 pb-24 lg:pb-8 overflow-x-hidden">
      {/* Watercolour botanical ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden z-0 opacity-55"
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <filter
              id="watercolorWash"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.03"
                numOctaves="3"
                result="noise"
              />
              <feDisplacementMap
                in="SourceGraphic"
                in2="noise"
                scale="14"
                xChannelSelector="R"
                yChannelSelector="G"
              />
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
          </defs>
          <g filter="url(#watercolorWash)" opacity="0.5">
            <ellipse
              cx="75"
              cy="90"
              rx="115"
              ry="58"
              transform="rotate(-25 75 90)"
              fill="#f2a7bc"
            />
            <ellipse
              cx="170"
              cy="48"
              rx="90"
              ry="42"
              transform="rotate(15 170 48)"
              fill="#9ac4a6"
            />
            <ellipse
              cx="45"
              cy="195"
              rx="88"
              ry="38"
              transform="rotate(-55 45 195)"
              fill="#f7d08a"
            />
          </g>
          <g filter="url(#watercolorWash)" opacity="0.5">
            <ellipse
              cx="1115"
              cy="720"
              rx="135"
              ry="62"
              transform="rotate(-30 1115 720)"
              fill="#92ba9d"
            />
            <ellipse
              cx="1025"
              cy="760"
              rx="105"
              ry="46"
              transform="rotate(10 1025 760)"
              fill="#eba4b8"
            />
            <ellipse
              cx="1155"
              cy="605"
              rx="95"
              ry="42"
              transform="rotate(-65 1155 605)"
              fill="#d6b8e0"
            />
          </g>
        </svg>
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Top App Bar */}
        <header className="bg-[#4f353f] text-[#fcf4f7] px-4 py-2.5 rounded-2xl mb-5 flex items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src="/pwa-192x192.png"
              alt="鱷魚餐點份數系統圖示"
              className="w-8 h-8 rounded-lg shrink-0 bg-[#fbf8f0] object-cover border border-white/30"
              referrerPolicy="no-referrer"
            />
            <span className="text-sm sm:text-base font-extrabold tracking-wide truncate">
              糖果屋瑪利歐餐點份數系統
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {clockText && (
              <span className="hidden md:inline-block bg-[#6b4855] px-2.5 py-1 rounded-lg font-mono text-xs text-[#fae6ed] tabular-nums">
                {clockText}
              </span>
            )}
            <button
              type="button"
              onClick={() => setHistoryOpen(true)}
              aria-label="開啟歷史手札"
              className="flex items-center gap-1.5 rounded-xl bg-[#6b4855] hover:bg-[#7f5766] text-[#fae6ed] font-bold px-3 py-2 text-xs sm:text-sm transition-colors cursor-pointer whitespace-nowrap min-h-[40px]"
            >
              <History className="w-4 h-4" />
              <span className="hidden sm:inline">歷史手札</span>
              <span className="tabular-nums">({historyRecords.length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? '關閉提示音效' : '開啟提示音效'}
              title={soundEnabled ? '音效開啟中' : '音效已靜音'}
              className="flex items-center justify-center rounded-xl bg-[#6b4855] hover:bg-[#7f5766] text-[#fae6ed] min-h-[40px] min-w-[40px] transition-colors cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>
            <PWAInstallButton />
          </div>
        </header>

        {/* Title & 3 Watercolour Theme Buttons */}
        <div className="flex flex-col lg:flex-row justify-between items-center mb-6 gap-4">
          <div className="flex items-center gap-3 text-center lg:text-left">
            <div className="hidden sm:flex items-center justify-center w-16 h-16 rounded-2xl bg-[#fbf8f0] border-2 border-[#d494a4]/60 shadow-xs shrink-0 overflow-hidden botanical-sway">
              <img
                src="/pwa-192x192.png"
                alt="經典鋼筆淡彩鱷魚便當插畫"
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <h1
                className="text-xl sm:text-2xl md:text-[29px] font-black serif-title tracking-wide"
                style={{color: theme.titleColor}}
              >
                {theme.mainTitle}
              </h1>
              <p className="text-xs sm:text-sm font-bold text-[#8a5c6b] mt-0.5">
                離線可用 PWA · 餐點統計、生態手札與 LINE 截圖一鍵生成
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 w-full lg:w-auto shrink-0">
            <button
              type="button"
              onClick={() => handleThemeChange('candyMario')}
              className={`big-oval-btn bg-gradient-to-r from-[#d46a84] to-[#e68a9f] px-3 sm:px-5 text-xs sm:text-sm whitespace-nowrap ${
                animalTheme === 'candyMario' ? 'ring-2 ring-[#593541]/40' : 'opacity-90'
              }`}
            >
              🍬 糖果瑪利歐
            </button>
            <button
              type="button"
              onClick={() => handleThemeChange('croc')}
              className={`big-oval-btn bg-gradient-to-r from-[#568567] to-[#74a384] px-3 sm:px-5 text-xs sm:text-sm whitespace-nowrap ${
                animalTheme === 'croc' ? 'ring-2 ring-[#2e523a]/40' : 'opacity-90'
              }`}
            >
              🐊 叢林鱷魚
            </button>
            <button
              type="button"
              onClick={() => handleThemeChange('bear')}
              className={`big-oval-btn bg-gradient-to-r from-[#7d5d4f] to-[#9c7868] px-3 sm:px-5 text-xs sm:text-sm whitespace-nowrap ${
                animalTheme === 'bear' ? 'ring-2 ring-[#593f32]/40' : 'opacity-90'
              }`}
            >
              🐻 糖霜黑熊
            </button>
          </div>
        </div>

        {/* Main 2-column Workspace (responsive tabs on mobile, side-by-side on desktop) */}
        <main className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className={mobileTab === 'form' ? 'block' : 'hidden lg:block'}>
            <MealFormPanel
              formData={formData}
              theme={theme}
              totalMeals={totalMeals}
              onUpdateField={handleUpdateField}
              onUpdateMealDetail={handleUpdateMealDetail}
              onImageUpload={handleImageUpload}
              onSaveDraft={handleSaveDraft}
              onLoadDraft={handleLoadDraft}
              onConfirmClear={handleConfirmClear}
            />
          </div>

          <div className={mobileTab === 'preview' ? 'block' : 'hidden lg:block'}>
            <LinePreviewPanel
              formData={formData}
              reportText={reportText}
              theme={theme}
              lineStyle={lineStyle}
              msgTimestamp={msgTimestamp}
              onChangeLineStyle={handleLineStyleChange}
              onCopyText={() => void handleCopyText()}
              onNotify={showNotice}
              onPlaySound={() => playForestChime(soundEnabled)}
            />
          </div>
        </main>
      </div>

      {/* Mobile Bottom Thumb-Zone Tab Switcher (compact, <= 10% viewport height) */}
      <nav
        aria-label="行動版工作區切換"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#ebd5dc] px-4 py-2 grid grid-cols-2 gap-2.5 shadow-[0_-4px_16px_rgba(79,53,63,0.08)]"
      >
        <button
          type="button"
          onClick={() => setMobileTab('form')}
          className={`min-h-[44px] rounded-xl font-black text-sm transition-all cursor-pointer whitespace-nowrap ${
            mobileTab === 'form'
              ? 'bg-[#b8627a] text-white shadow-xs'
              : 'bg-[#fdf4f7] text-[#693948]'
          }`}
        >
          📝 填寫餐點
        </button>
        <button
          type="button"
          onClick={() => setMobileTab('preview')}
          className={`min-h-[44px] rounded-xl font-black text-sm transition-all cursor-pointer whitespace-nowrap tabular-nums ${
            mobileTab === 'preview'
              ? 'bg-[#538567] text-white shadow-xs'
              : 'bg-[#f1f7f3] text-[#2e523a]'
          }`}
        >
          🖼️ LINE 預覽 ({totalMeals} 份)
        </button>
      </nav>

      <OfflineIndicator />

      <CustomModal
        modal={modal}
        onClose={() => setModal((prev) => ({...prev, open: false}))}
      />

      <HistoryModal
        open={historyOpen}
        records={historyRecords}
        onClose={() => setHistoryOpen(false)}
        onLoadRecord={handleLoadHistoryRecord}
        onDeleteRecord={handleDeleteHistoryRecord}
      />
    </div>
  );
}
