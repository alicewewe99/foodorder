import React from 'react';
import {Trash2, Upload, X} from 'lucide-react';
import {
  MEAL_CATEGORIES,
  MEAL_DIET_ITEMS,
  THEME_CONFIGS,
  type SavedReportRecord,
} from '../types/meal';

interface HistoryModalProps {
  open: boolean;
  records: SavedReportRecord[];
  onClose: () => void;
  onLoadRecord: (record: SavedReportRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  open,
  records,
  onClose,
  onLoadRecord,
  onDeleteRecord,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 bg-[#362229]/45 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#fffdfd] border-4 border-[#d48c9f] rounded-3xl max-w-lg w-full max-h-[82vh] flex flex-col shadow-2xl modal-pop overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#f0dde3] bg-[#fdf4f7]">
          <h3 className="text-lg font-black text-[#593541] serif-title">
            📚 本機歷史餐點手札 ({records.length})
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉歷史紀錄"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full bg-white hover:bg-[#f7dce4] text-[#693948] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-3">
          {records.length === 0 ? (
            <div className="text-center py-10 text-sm font-bold text-[#8a5c6b]">
              尚未儲存任何餐點手札。點擊「儲存本機手札」即可保存紀錄供離線隨時查閱！
            </div>
          ) : (
            records.map((rec) => {
              const total =
                (rec.data.mealStd || 0) +
                (rec.data.meal116 || 0) +
                (rec.data.mealDem || 0) +
                (rec.data.mealTrial || 0);
              const tCfg = THEME_CONFIGS[rec.theme] || THEME_CONFIGS.candyMario;
              const details = rec.data.mealDetails;
              const dietSummary = details
                ? MEAL_DIET_ITEMS.map((item) => {
                    const count = MEAL_CATEGORIES.reduce(
                      (sum, cat) => sum + (details[cat.key]?.[item.key] || 0),
                      0,
                    );
                    return `${item.label}${count}`;
                  }).join(' / ')
                : null;

              return (
                <div
                  key={rec.id}
                  className="rounded-2xl border border-[#ebd5dc] bg-[#fff9fb] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm font-black text-[#593541] tabular-nums">
                      <span>{tCfg.emoji}</span>
                      <span>{rec.data.date || '未設定日期'}</span>
                      <span className="text-[#8a5c6b]">·</span>
                      <span className="text-[#b8627a]">共 {total} 份</span>
                    </div>
                    <div className="text-xs font-bold text-[#754856] mt-1 truncate tabular-nums">
                      病房:{rec.data.mealStd} / 失智據點:{rec.data.meal116} / 老日刷卡名單:
                      {rec.data.mealDem} / 試行:{rec.data.mealTrial}
                    </div>
                    {dietSummary && (
                      <div className="text-[11px] font-bold text-[#8a5c6b] mt-0.5 truncate tabular-nums">
                        細項：{dietSummary}
                      </div>
                    )}
                    {rec.data.listName && (
                      <div className="text-xs text-[#8a5c6b] mt-0.5 truncate">
                        名單：{rec.data.listName}
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onLoadRecord(rec)}
                      className="inline-flex items-center gap-1 bg-[#648c7a] hover:bg-[#527867] text-white font-bold px-3.5 py-2 rounded-xl text-xs cursor-pointer min-h-[40px]"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      載入
                    </button>
                    <button
                      type="button"
                      aria-label="刪除此紀錄"
                      onClick={() => onDeleteRecord(rec.id)}
                      className="inline-flex items-center justify-center bg-[#faedf1] hover:bg-[#f2d5de] text-[#9c334f] min-h-[40px] min-w-[40px] rounded-xl cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
