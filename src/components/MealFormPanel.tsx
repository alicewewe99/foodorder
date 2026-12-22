import React, {useRef} from 'react';
import {Minus, Plus, RotateCcw, Save, FolderOpen, X, ImagePlus} from 'lucide-react';
import {
  MEAL_CATEGORIES,
  MEAL_DIET_ITEMS,
  type MealCategoryKey,
  type MealDietKey,
  type MealFormData,
  type ThemeConfig,
} from '../types/meal';

interface MealFormPanelProps {
  formData: MealFormData;
  theme: ThemeConfig;
  totalMeals: number;
  onUpdateField: <K extends keyof MealFormData>(key: K, value: MealFormData[K]) => void;
  onUpdateMealDetail: (
    category: MealCategoryKey,
    diet: MealDietKey,
    value: number,
  ) => void;
  onImageUpload: (slot: 'img1' | 'img2', file: File | null) => void;
  onSaveDraft: () => void;
  onLoadDraft: () => void;
  onConfirmClear: () => void;
}

export const MealFormPanel: React.FC<MealFormPanelProps> = ({
  formData,
  theme,
  totalMeals,
  onUpdateField,
  onUpdateMealDetail,
  onImageUpload,
  onSaveDraft,
  onLoadDraft,
  onConfirmClear,
}) => {
  const fileInput1Ref = useRef<HTMLInputElement>(null);
  const fileInput2Ref = useRef<HTMLInputElement>(null);

  const handleStepSubItem = (
    category: MealCategoryKey,
    diet: MealDietKey,
    delta: number,
  ) => {
    const current = formData.mealDetails[category]?.[diet] || 0;
    onUpdateMealDetail(category, diet, Math.max(0, current + delta));
  };

  const dietTotals = MEAL_DIET_ITEMS.reduce<Record<MealDietKey, number>>(
    (acc, item) => {
      acc[item.key] = MEAL_CATEGORIES.reduce(
        (sum, cat) => sum + (formData.mealDetails[cat.key]?.[item.key] || 0),
        0,
      );
      return acc;
    },
    {regular: 0, minced: 0, semiLiquid: 0, veg: 0},
  );

  const handleClearImage = (slot: 'img1' | 'img2') => {
    onUpdateField(slot, null);
    if (slot === 'img1' && fileInput1Ref.current) {
      fileInput1Ref.current.value = '';
    }
    if (slot === 'img2' && fileInput2Ref.current) {
      fileInput2Ref.current.value = '';
    }
  };

  return (
    <section
      className="theme-panel p-5 sm:p-6 relative overflow-hidden"
      style={{borderColor: theme.panelBorder}}
    >
      {/* Watercolour character badge */}
      <div
        aria-hidden="true"
        className="hidden sm:flex absolute top-4 right-5 z-10 select-none items-center gap-1.5 bg-[#fff5f8]/95 px-3 py-1.5 rounded-full border border-[#ebbecb] shadow-2xs botanical-sway"
      >
        <span className="text-lg">{theme.decoEmojis[0]}</span>
        <span className="text-xl">{theme.decoEmojis[1]}</span>
        <span className="text-xl">{theme.decoEmojis[2]}</span>
        <span className="text-base">{theme.decoEmojis[3]}</span>
      </div>

      <div className="flex items-center justify-between gap-3 mb-4 sm:pr-36">
        <h2
          className="text-xl sm:text-2xl font-black serif-title"
          style={{color: theme.titleColor}}
        >
          🍭 餐點觀察紀錄區
        </h2>
        <button
          type="button"
          onClick={onConfirmClear}
          className="flex items-center gap-1.5 text-xs bg-[#faedf1] hover:bg-[#f2d5de] text-[#784857] hover:text-[#9c334f] font-bold px-3.5 py-2 rounded-full transition-colors cursor-pointer border border-[#ebd0d8] whitespace-nowrap shrink-0 min-h-[38px]"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          清空重填
        </button>
      </div>

      <div className="space-y-4">
        {/* Date */}
        <div>
          <label
            htmlFor="datePicker"
            className="block font-extrabold mb-1 text-sm"
            style={{color: theme.labelColor}}
          >
            📅 觀察日期
          </label>
          <input
            id="datePicker"
            type="date"
            value={formData.date}
            onChange={(e) => onUpdateField('date', e.target.value)}
            className="w-full p-2.5 sm:p-3 border-2 border-dashed border-[#d998aa] rounded-2xl font-bold focus:outline-none focus:border-[#b8627a] bg-[#fffafb] text-[#452b34] min-h-[46px]"
          />
        </div>

        {/* Roster */}
        <div>
          <label
            htmlFor="listName"
            className="block font-extrabold mb-1 text-sm"
            style={{color: theme.labelColor}}
          >
            📋 據點名單
          </label>
          <textarea
            id="listName"
            value={formData.listName}
            onChange={(e) => onUpdateField('listName', e.target.value)}
            placeholder="請輸入今日糖果屋叢林據點出席名單..."
            className="w-full p-3 watercolor-input rounded-2xl h-16 resize-y text-sm sm:text-base"
          />
        </div>

        {/* Leave & Half-day */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="restList"
              className="block font-extrabold mb-1 text-sm"
              style={{color: theme.labelColor}}
            >
              💤 請假
            </label>
            <textarea
              id="restList"
              value={formData.restList}
              onChange={(e) => onUpdateField('restList', e.target.value)}
              placeholder="無則留白"
              className="w-full p-2.5 watercolor-input rounded-2xl h-14 resize-y text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="halfList"
              className="block font-extrabold mb-1 text-sm"
              style={{color: theme.labelColor}}
            >
              ☀️ 半天
            </label>
            <textarea
              id="halfList"
              value={formData.halfList}
              onChange={(e) => onUpdateField('halfList', e.target.value)}
              placeholder="無則留白"
              className="w-full p-2.5 watercolor-input rounded-2xl h-14 resize-y text-sm"
            />
          </div>
        </div>

        {/* Veg & Remarks */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="vegList"
              className="block font-extrabold mb-1 text-sm"
              style={{color: theme.labelColor}}
            >
              🥗 吃素 (草食)
            </label>
            <textarea
              id="vegList"
              value={formData.vegList}
              onChange={(e) => onUpdateField('vegList', e.target.value)}
              placeholder="無則留白"
              className="w-full p-2.5 watercolor-input rounded-2xl h-14 resize-y text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="remarks"
              className="block font-extrabold mb-1 text-sm"
              style={{color: theme.labelColor}}
            >
              📝 生態備註
            </label>
            <textarea
              id="remarks"
              value={formData.remarks}
              onChange={(e) => onUpdateField('remarks', e.target.value)}
              placeholder="特殊飲食或叮嚀備註..."
              className="w-full p-2.5 watercolor-input rounded-2xl h-14 resize-y text-sm"
            />
          </div>
        </div>

        {/* Meal Portion Counters with 4 Diet Sub-items (普伙, 細碎, 半流, 素食) */}
        <div>
          <span
            className="block text-sm font-black mb-2"
            style={{color: theme.labelColor}}
          >
            🍱 餐點份數統計（普伙 / 細碎 / 半流 / 素食）
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
            {MEAL_CATEGORIES.map(({key, label, emoji, dietKeys}) => {
              const catSubtotal = formData[key] || 0;
              const breakdown = formData.mealDetails[key];
              const visibleDietItems = MEAL_DIET_ITEMS.filter((diet) =>
                dietKeys.includes(diet.key),
              );
              return (
                <div
                  key={key}
                  className="bg-[#fffcfd] p-3 rounded-2xl border-2 border-[#ebd5dc] shadow-2xs flex flex-col gap-2.5"
                >
                  <div className="flex items-center justify-between border-b border-[#f5e7ec] pb-2">
                    <span className="text-sm font-black text-[#593541]">
                      {emoji} {label}
                    </span>
                    <span className="text-xs font-extrabold text-[#b8627a] tabular-nums">
                      小計 {catSubtotal} 份
                    </span>
                  </div>

                  <div className="space-y-2">
                    {visibleDietItems.map((diet) => {
                      const val = breakdown?.[diet.key] || 0;
                      const inputId = `meal-${key}-${diet.key}`;
                      return (
                        <div
                          key={diet.key}
                          className="flex items-center justify-between gap-2"
                        >
                          <label
                            htmlFor={inputId}
                            className="text-xs sm:text-sm font-extrabold text-[#754856] whitespace-nowrap shrink-0"
                          >
                            {diet.label}
                          </label>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              aria-label={`減少 ${label} ${diet.label} 份數`}
                              onClick={() => handleStepSubItem(key, diet.key, -1)}
                              className="flex items-center justify-center min-h-[36px] min-w-[36px] rounded-xl bg-[#f5e7ec] hover:bg-[#ebd3dc] active:scale-95 text-[#6e3a49] font-black transition-all cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <input
                              id={inputId}
                              type="number"
                              min={0}
                              inputMode="numeric"
                              value={val === 0 ? '' : val}
                              placeholder="0"
                              onChange={(e) => {
                                const parsed = parseInt(e.target.value, 10);
                                onUpdateMealDetail(
                                  key,
                                  diet.key,
                                  Number.isNaN(parsed) ? 0 : Math.max(0, parsed),
                                );
                              }}
                              className="w-12 sm:w-14 py-1 px-1 bg-[#fcf2f5] rounded-xl text-center font-black text-base text-[#4d2c36] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#d46a84]"
                            />
                            <button
                              type="button"
                              aria-label={`增加 ${label} ${diet.label} 份數`}
                              onClick={() => handleStepSubItem(key, diet.key, 1)}
                              className="flex items-center justify-center min-h-[36px] min-w-[36px] rounded-xl bg-[#e8f2eb] hover:bg-[#d5e8db] active:scale-95 text-[#2e523a] font-black transition-all cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-xs font-bold text-[#8a5c6b] shrink-0">
                              份
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Total Meal Box */}
        <div
          className="p-4 rounded-2xl text-center font-black border-2 transition-colors"
          style={{
            backgroundColor: theme.totalBoxBg,
            borderColor: theme.totalBoxBorder,
            color: theme.totalBoxText,
          }}
        >
          <div>
            <span>{theme.emoji} 便當總數：</span>
            <span className="text-3xl sm:text-4xl mx-1.5 tabular-nums">
              {totalMeals}
            </span>
            <span>份</span>
          </div>
          <div className="mt-2 text-xs sm:text-sm font-extrabold opacity-90 tabular-nums">
            普伙 {dietTotals.regular} 份 · 細碎 {dietTotals.minced} 份 · 半流{' '}
            {dietTotals.semiLiquid} 份 · 素食 {dietTotals.veg} 份
          </div>
        </div>

        {/* Dual Image Upload */}
        <div className="space-y-3 bg-[#fdf2f5]/85 p-3.5 rounded-2xl border border-[#edd5dc]">
          <span
            className="flex items-center gap-1.5 text-sm font-black"
            style={{color: theme.labelColor}}
          >
            <ImagePlus className="w-4 h-4" />
            生態影像紀錄 (最多兩張)
          </span>

          {/* Slot 1 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                ref={fileInput1Ref}
                type="file"
                accept="image/*"
                aria-label="上傳照片 1"
                onChange={(e) =>
                  onImageUpload('img1', e.target.files?.[0] ?? null)
                }
                className="w-full p-1.5 bg-white border border-[#e3c8d0] rounded-xl text-xs sm:text-sm file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#f7dce4] file:text-[#6e3a49] hover:file:bg-[#f2cad6] cursor-pointer"
              />
              {formData.img1 && (
                <button
                  type="button"
                  onClick={() => handleClearImage('img1')}
                  aria-label="移除照片 1"
                  className="bg-[#f2e4e8] hover:bg-[#ebccd4] text-[#69444f] hover:text-[#9c2f4d] min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {formData.img1 && (
              <div className="flex justify-center">
                <img
                  src={formData.img1}
                  alt="生態影像紀錄 1"
                  className="preview-img"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </div>

          {/* Slot 2 */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                ref={fileInput2Ref}
                type="file"
                accept="image/*"
                aria-label="上傳照片 2"
                onChange={(e) =>
                  onImageUpload('img2', e.target.files?.[0] ?? null)
                }
                className="w-full p-1.5 bg-white border border-[#e3c8d0] rounded-xl text-xs sm:text-sm file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-bold file:bg-[#f7dce4] file:text-[#6e3a49] hover:file:bg-[#f2cad6] cursor-pointer"
              />
              {formData.img2 && (
                <button
                  type="button"
                  onClick={() => handleClearImage('img2')}
                  aria-label="移除照片 2"
                  className="bg-[#f2e4e8] hover:bg-[#ebccd4] text-[#69444f] hover:text-[#9c2f4d] min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-xs font-bold shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            {formData.img2 && (
              <div className="flex justify-center">
                <img
                  src={formData.img2}
                  alt="生態影像紀錄 2"
                  className="preview-img"
                  referrerPolicy="no-referrer"
                />
              </div>
            )}
          </div>
        </div>

        {/* Save / Load Local Draft Buttons */}
        <div className="grid grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={onSaveDraft}
            className="flex items-center justify-center gap-2 bg-[#c9875b] hover:bg-[#b5744a] text-white font-extrabold py-3 px-4 rounded-2xl shadow-md active:translate-y-0.5 transition-all cursor-pointer text-sm sm:text-base min-h-[48px]"
          >
            <Save className="w-4 h-4 shrink-0" />
            儲存本機手札
          </button>
          <button
            type="button"
            onClick={onLoadDraft}
            className="flex items-center justify-center gap-2 bg-[#648c7a] hover:bg-[#527867] text-white font-extrabold py-3 px-4 rounded-2xl shadow-md active:translate-y-0.5 transition-all cursor-pointer text-sm sm:text-base min-h-[48px]"
          >
            <FolderOpen className="w-4 h-4 shrink-0" />
            載入本機手札
          </button>
        </div>
      </div>
    </section>
  );
};
