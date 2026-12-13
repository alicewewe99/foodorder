import React, {useRef, useState} from 'react';
import html2canvas from 'html2canvas';
import {Camera, Copy, Download, Share2} from 'lucide-react';
import type {LineStyle, MealFormData, ThemeConfig} from '../types/meal';

interface LinePreviewPanelProps {
  formData: MealFormData;
  reportText: string;
  theme: ThemeConfig;
  lineStyle: LineStyle;
  msgTimestamp: string;
  onChangeLineStyle: (style: LineStyle) => void;
  onCopyText: () => void;
  onNotify: (icon: string, title: string, message: string) => void;
  onPlaySound: () => void;
}

export const LinePreviewPanel: React.FC<LinePreviewPanelProps> = ({
  formData,
  reportText,
  theme,
  lineStyle,
  msgTimestamp,
  onChangeLineStyle,
  onCopyText,
  onNotify,
  onPlaySound,
}) => {
  const captureRef = useRef<HTMLDivElement>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedUrl, setGeneratedUrl] = useState<string | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);

  const canWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  // Derive LINE preview visuals from selected style + theme
  const lineAvatar =
    lineStyle === 'mario'
      ? '🍄'
      : lineStyle === 'candy'
        ? '🍭'
        : theme.natureLineAvatar;
  const senderAvatar =
    lineStyle === 'mario'
      ? '🦖'
      : lineStyle === 'candy'
        ? '🧁'
        : theme.natureSenderAvatar;
  const senderName =
    lineStyle === 'mario'
      ? '叢林瑪利歐與耀西冒險隊'
      : lineStyle === 'candy'
        ? '甜蜜糖果屋點心精靈'
        : theme.natureSenderName;
  const senderBadge =
    lineStyle === 'mario'
      ? '⭐'
      : lineStyle === 'candy'
        ? '🍬'
        : theme.natureSenderBadge;
  const roomTitle =
    lineStyle === 'mario'
      ? '🍄 叢林瑪利歐王國餐點回報群'
      : lineStyle === 'candy'
        ? '🍬 夢幻糖果屋餐點幸福群組'
        : theme.natureRoomTitle;
  const subStatus =
    lineStyle === 'mario'
      ? '● 冒險金幣與無敵星充能中'
      : lineStyle === 'candy'
        ? '● 草莓馬卡龍與棉花糖派送中'
        : '● 自然水彩手札離線執行中';
  const badgeText =
    lineStyle === 'mario'
      ? '⭐ 冒險 LINE'
      : lineStyle === 'candy'
        ? '🍰 糖果 LINE'
        : 'LINE 聊天室';

  const containerStyleClass =
    lineStyle === 'mario'
      ? 'line-style-mario'
      : lineStyle === 'candy'
        ? 'line-style-candy'
        : '';

  const natureBgColor =
    lineStyle === 'nature' ? theme.natureLineBg : undefined;

  const handleGenerateScreenshot = async () => {
    if (!captureRef.current) return;
    onPlaySound();
    setIsGenerating(true);
    setCaptureError(null);
    setGeneratedUrl(null);

    let bgForCapture = theme.natureLineBg;
    if (lineStyle === 'mario') bgForCapture = '#3b8d40';
    else if (lineStyle === 'candy') bgForCapture = '#f9a8d4';

    try {
      const canvas = await html2canvas(captureRef.current, {
        scale: 2.5,
        backgroundColor: bgForCapture,
        useCORS: true,
      });
      const dataUrl = canvas.toDataURL('image/png');
      setGeneratedUrl(dataUrl);
    } catch {
      setCaptureError('圖片生成失敗，請確認上傳照片格式是否正確。');
      onNotify('⚠️', '截圖失敗', '圖片生成失敗，請確認照片格式是否正確。');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWebShareImage = async () => {
    if (!generatedUrl || !navigator.share) return;
    try {
      const res = await fetch(generatedUrl);
      const blob = await res.blob();
      const file = new File(
        [blob],
        `糖果叢林餐點回報_${formData.date || '今日'}.png`,
        {type: 'image/png'},
      );
      if (navigator.canShare && navigator.canShare({files: [file]})) {
        await navigator.share({
          title: '餐點份數回報',
          text: reportText,
          files: [file],
        });
      } else {
        await navigator.share({
          title: '餐點份數回報',
          text: reportText,
        });
      }
    } catch {
      // User cancelled share or share not completed
    }
  };

  const isMobile =
    typeof navigator !== 'undefined' &&
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    );

  const fileName = `糖果叢林餐點回報_${formData.date || '今日'}.png`;

  return (
    <section
      className="theme-panel p-5 sm:p-6 flex flex-col justify-between"
      style={{borderColor: theme.panelBorder}}
    >
      <div>
        <h2
          className="text-xl sm:text-2xl font-black serif-title mb-3"
          style={{color: theme.titleColor}}
        >
          🖼️ 叢林 LINE 報告預覽與輸出區
        </h2>

        {/* LINE Style Switcher */}
        <div
          className="grid grid-cols-3 gap-2 mb-4 bg-[#faedf1]/90 p-1.5 rounded-2xl border border-[#e8ccd4]"
          role="tablist"
          aria-label="LINE 對話框風格切換"
        >
          <button
            type="button"
            role="tab"
            aria-selected={lineStyle === 'nature'}
            onClick={() => onChangeLineStyle('nature')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer min-h-[42px] whitespace-nowrap ${
              lineStyle === 'nature'
                ? 'bg-[#b8627a] text-white shadow-xs'
                : 'text-[#6e4552] hover:bg-white/70'
            }`}
          >
            🌿 自然水彩
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lineStyle === 'mario'}
            onClick={() => onChangeLineStyle('mario')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer min-h-[42px] whitespace-nowrap ${
              lineStyle === 'mario'
                ? 'bg-[#dc2626] text-[#fef08a] shadow-xs'
                : 'text-[#6e4552] hover:bg-white/70'
            }`}
          >
            🍄 叢林瑪利歐
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={lineStyle === 'candy'}
            onClick={() => onChangeLineStyle('candy')}
            className={`py-2 px-2 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer min-h-[42px] whitespace-nowrap ${
              lineStyle === 'candy'
                ? 'bg-gradient-to-r from-[#ec4899] to-[#a855f7] text-white shadow-xs'
                : 'text-[#6e4552] hover:bg-white/70'
            }`}
          >
            🍬 糖果屋風格
          </button>
        </div>

        {/* Capture Container */}
        <div
          ref={captureRef}
          className={`line-chat-container ${containerStyleClass}`}
          style={{backgroundColor: natureBgColor}}
        >
          {/* LINE Header */}
          <div className="line-header">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl bg-[#fff5f8]/15 p-1.5 rounded-full shrink-0">
                {lineAvatar}
              </span>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-bold tracking-wide truncate">
                  {roomTitle}
                </div>
                <div
                  className={`text-xs truncate ${
                    lineStyle === 'mario'
                      ? 'text-[#fde047] font-bold'
                      : lineStyle === 'candy'
                        ? 'text-[#fce7f3] font-bold'
                        : 'text-[#f8c6d4] font-normal'
                  }`}
                >
                  {subStatus}
                </div>
              </div>
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-full shrink-0 border whitespace-nowrap ${
                lineStyle === 'mario'
                  ? 'bg-[#b91c1c] text-[#fef08a] border-[#facc15]'
                  : lineStyle === 'candy'
                    ? 'bg-[#db2777] text-white border-white/40'
                    : 'bg-[#7d4e5d] text-[#fcebf0] border-white/15'
              }`}
            >
              {badgeText}
            </span>
          </div>

          {/* LINE Body */}
          <div className="p-4 flex gap-3 items-start relative">
            <div
              className={`w-11 h-11 rounded-full flex items-center justify-center text-2xl shadow-md border-2 shrink-0 select-none ${
                lineStyle === 'mario'
                  ? 'bg-[#fef08a] border-[#dc2626]'
                  : lineStyle === 'candy'
                    ? 'bg-[#fff0f6] border-[#f472b6]'
                    : 'bg-[#fff7f9] border-[#ebc3ce]'
              }`}
            >
              {senderAvatar}
            </div>
            <div className="max-w-[calc(100%-56px)] w-full">
              <div className="text-xs text-[#fff9fb] mb-1 font-bold drop-shadow-xs flex items-center gap-1.5">
                <span>{senderName}</span>
                <span className="opacity-90">{senderBadge}</span>
              </div>
              <div className="line-bubble">
                <div className="whitespace-pre-line text-sm sm:text-base font-extrabold text-[#38272d] leading-relaxed tabular-nums">
                  {reportText}
                </div>
                {(formData.img1 || formData.img2) && (
                  <div className="flex flex-col items-center mt-2.5 gap-2">
                    {formData.img1 && (
                      <img
                        src={formData.img1}
                        alt="生態影像紀錄 1"
                        className="preview-img"
                        referrerPolicy="no-referrer"
                      />
                    )}
                    {formData.img2 && (
                      <img
                        src={formData.img2}
                        alt="生態影像紀錄 2"
                        className="preview-img"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                )}
              </div>
              <div className="text-[11px] text-[#fff7f9] mt-1 text-right font-medium drop-shadow-xs tabular-nums">
                {msgTimestamp} ✓✓
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3.5 mt-6">
        <button
          type="button"
          onClick={onCopyText}
          className="big-oval-btn bg-gradient-to-r from-[#538567] to-[#6ea181] gap-2 text-sm sm:text-base px-3"
        >
          <Copy className="w-4 h-4 shrink-0" />
          複製文字
        </button>
        <button
          type="button"
          disabled={isGenerating}
          onClick={() => void handleGenerateScreenshot()}
          className="big-oval-btn bg-gradient-to-r from-[#c4647e] to-[#de819a] gap-2 text-sm sm:text-base px-3 disabled:opacity-70"
        >
          <Camera className="w-4 h-4 shrink-0" />
          {isGenerating ? '生成中...' : '生成水彩截圖'}
        </button>
      </div>

      {/* Generated Image Preview & Download / Share */}
      {(isGenerating || generatedUrl || captureError) && (
        <div className="mt-5 p-4 bg-[#fcf0f4] rounded-2xl border-2 border-[#e6bcc8] text-center text-[#5c323f] font-black">
          {isGenerating && (
            <div className="text-sm sm:text-base">
              🎨 正在為您渲染 LINE 報告圖片，請稍候...
            </div>
          )}
          {captureError && (
            <div className="text-sm sm:text-base text-rose-700">
              {captureError}
            </div>
          )}
          {generatedUrl && (
            <>
              <div className="text-sm sm:text-base mb-3">
                {isMobile
                  ? '👇 水彩報告圖已生成！可長按圖片儲存、下載或直接分享'
                  : '👇 水彩報告圖已生成！點擊下方按鈕即可下載 PNG 圖片'}
              </div>
              <div className="flex flex-col items-center gap-3">
                <img
                  src={generatedUrl}
                  alt="生成的 LINE 餐點報告截圖"
                  className="w-full max-w-md rounded-2xl shadow-xl border-4 border-white"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-wrap justify-center gap-2.5">
                  <a
                    href={generatedUrl}
                    download={fileName}
                    className="inline-flex items-center gap-1.5 bg-[#b8627a] hover:bg-[#9e4f65] text-white font-black px-5 py-2.5 rounded-full shadow-md transition-all text-sm min-h-[44px]"
                  >
                    <Download className="w-4 h-4" />
                    一鍵下載 PNG
                  </a>
                  {canWebShare && (
                    <button
                      type="button"
                      onClick={() => void handleWebShareImage()}
                      className="inline-flex items-center gap-1.5 bg-[#538567] hover:bg-[#426c53] text-white font-black px-5 py-2.5 rounded-full shadow-md transition-all text-sm cursor-pointer min-h-[44px]"
                    >
                      <Share2 className="w-4 h-4" />
                      分享至 LINE
                    </button>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </section>
  );
};
