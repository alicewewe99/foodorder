import React, {useEffect, useRef, useState} from 'react';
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

/**
 * Resolves modern CSS color functions (oklch, oklab, color-mix) into standard rgba()
 * strings using a 1x1 2D canvas so html2canvas never throws unsupported color errors.
 */
function createCssColorSanitizer() {
  const canvas = document.createElement('canvas');
  canvas.width = 1;
  canvas.height = 1;
  const ctx = canvas.getContext('2d', {willReadFrequently: true});
  const cache = new Map<string, string>();

  const toRgba = (expr: string): string => {
    const cached = cache.get(expr);
    if (cached) return cached;
    if (!ctx) return 'transparent';
    ctx.clearRect(0, 0, 1, 1);
    ctx.fillStyle = 'rgba(0,0,0,0)';
    ctx.fillStyle = expr;
    ctx.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = ctx.getImageData(0, 0, 1, 1).data;
    const alpha = +(a / 255).toFixed(3);
    const result =
      alpha === 1 ? `rgb(${r}, ${g}, ${b})` : `rgba(${r}, ${g}, ${b}, ${alpha})`;
    cache.set(expr, result);
    return result;
  };

  const replaceUnsupportedColors = (cssText: string): string => {
    let processed = cssText;
    if (processed.includes('in oklab')) {
      processed = processed.replace(/\s+in\s+oklab\b/g, '');
    }
    if (processed.includes('in oklch')) {
      processed = processed.replace(/\s+in\s+oklch\b/g, '');
    }
    if (
      !processed.includes('oklab(') &&
      !processed.includes('oklch(') &&
      !processed.includes('color-mix(')
    ) {
      return processed;
    }

    let out = '';
    let i = 0;
    const targets = ['color-mix(', 'oklab(', 'oklch('];

    while (i < processed.length) {
      let nextIdx = -1;
      for (const t of targets) {
        const idx = processed.indexOf(t, i);
        if (idx !== -1 && (nextIdx === -1 || idx < nextIdx)) {
          nextIdx = idx;
        }
      }
      if (nextIdx === -1) {
        out += processed.slice(i);
        break;
      }

      out += processed.slice(i, nextIdx);
      const start = nextIdx;
      let depth = 0;
      let j = start;
      for (; j < processed.length; j++) {
        const ch = processed[j];
        if (ch === '(') depth++;
        else if (ch === ')') {
          depth--;
          if (depth === 0) {
            j++;
            break;
          }
        }
      }
      const expr = processed.slice(start, j);
      out += toRgba(expr);
      i = j;
    }
    return out;
  };

  return {toRgba, replaceUnsupportedColors};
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
  const [generatedBlobUrl, setGeneratedBlobUrl] = useState<string | null>(null);
  const [generatedBlob, setGeneratedBlob] = useState<Blob | null>(null);
  const [captureError, setCaptureError] = useState<string | null>(null);

  // Clean up object URL when regenerated or unmounted
  useEffect(() => {
    return () => {
      if (generatedBlobUrl) {
        URL.revokeObjectURL(generatedBlobUrl);
      }
    };
  }, [generatedBlobUrl]);

  const canWebShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  // Derive LINE preview visuals from selected style + theme
  const lineAvatar =
    lineStyle === 'mario'
      ? '🍄'
      : lineStyle === 'candy'
        ? '🏮'
        : theme.natureLineAvatar;
  const senderAvatar =
    lineStyle === 'mario'
      ? '🦖'
      : lineStyle === 'candy'
        ? '🐊'
        : theme.natureSenderAvatar;
  const senderName =
    lineStyle === 'mario'
      ? '叢林瑪利歐與耀西冒險隊'
      : lineStyle === 'candy'
        ? '鱷魚與黑熊賀歲小隊'
        : theme.natureSenderName;
  const senderBadge =
    lineStyle === 'mario'
      ? '⭐'
      : lineStyle === 'candy'
        ? '🐻🧧'
        : theme.natureSenderBadge;
  const roomTitle =
    lineStyle === 'mario'
      ? '🍄 叢林瑪利歐王國餐點回報群'
      : lineStyle === 'candy'
        ? '🧧 鱷魚黑熊中國新年餐點報喜群'
        : theme.natureRoomTitle;
  const subStatus =
    lineStyle === 'mario'
      ? '● 冒險金幣與無敵星充能中'
      : lineStyle === 'candy'
        ? '● 吉祥如意、賀歲便當派送中'
        : '● 自然水彩手札離線執行中';
  const badgeText =
    lineStyle === 'mario'
      ? '⭐ 冒險 LINE'
      : lineStyle === 'candy'
        ? '🏮 新年 LINE'
        : 'LINE 聊天室';

  const containerStyleClass =
    lineStyle === 'mario'
      ? 'line-style-mario'
      : lineStyle === 'candy'
        ? 'line-style-candy'
        : '';

  const natureBgColor =
    lineStyle === 'nature' ? theme.natureLineBg : undefined;

  const fileName = `糖果叢林餐點回報_${formData.date || '今日'}.png`;

  const handleGenerateScreenshot = async () => {
    if (!captureRef.current) return;
    onPlaySound();
    setIsGenerating(true);
    setCaptureError(null);

    if (generatedBlobUrl) {
      URL.revokeObjectURL(generatedBlobUrl);
      setGeneratedBlobUrl(null);
      setGeneratedBlob(null);
    }

    let bgForCapture = theme.natureLineBg;
    if (lineStyle === 'mario') bgForCapture = '#3b8d40';
    else if (lineStyle === 'candy') bgForCapture = '#b91c1c';

    try {
      const {replaceUnsupportedColors} = createCssColorSanitizer();

      const canvas = await html2canvas(captureRef.current, {
        scale: 2,
        backgroundColor: bgForCapture,
        useCORS: true,
        logging: false,
        onclone: (clonedDoc, clonedElement) => {
          // 1. Sanitize both <style> tags (dev) and linked CSS stylesheets (production build)
          Array.from(clonedDoc.styleSheets).forEach((sheet) => {
            try {
              const rules = sheet.cssRules;
              if (!rules) return;
              const rawCss = Array.from(rules)
                .map((r) => r.cssText)
                .join('\n');
              if (
                rawCss.includes('oklab') ||
                rawCss.includes('oklch') ||
                rawCss.includes('color-mix')
              ) {
                const sanitizedCss = replaceUnsupportedColors(rawCss);
                const owner = sheet.ownerNode;
                if (owner && owner.parentNode) {
                  const replacementStyle = clonedDoc.createElement('style');
                  replacementStyle.textContent = sanitizedCss;
                  owner.parentNode.replaceChild(replacementStyle, owner);
                }
              }
            } catch {
              // Ignore cross-origin stylesheets (e.g. Google Fonts)
            }
          });

          // 2. Disable CSS transitions on cloned subtree so capture reflects settled visual state
          clonedElement.style.transition = 'none';
          clonedElement.querySelectorAll<HTMLElement>('*').forEach((el) => {
            el.style.transition = 'none';
          });
        },
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error('Canvas toBlob returned null'));
          },
          'image/png',
          1.0,
        );
      });

      const objectUrl = URL.createObjectURL(blob);
      setGeneratedBlob(blob);
      setGeneratedBlobUrl(objectUrl);
    } catch (err) {
      console.error('Screenshot generation error:', err);
      setCaptureError('圖片生成失敗，請確認上傳照片格式是否正確。');
      onNotify('⚠️', '截圖失敗', '圖片生成失敗，請確認照片格式是否正確。');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleWebShareImage = async () => {
    if (!generatedBlob || !navigator.share) return;
    try {
      const file = new File([generatedBlob], fileName, {type: 'image/png'});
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
            className={`py-2 px-1.5 rounded-xl text-xs sm:text-sm font-black transition-all cursor-pointer min-h-[42px] whitespace-nowrap truncate ${
              lineStyle === 'candy'
                ? 'bg-gradient-to-r from-[#b91c1c] to-[#d97706] text-[#fef3c7] shadow-xs'
                : 'text-[#6e4552] hover:bg-white/70'
            }`}
          >
            🧧 鱷魚黑熊新年
          </button>
        </div>

        {/* Capture Container (strictly hex/rgba inside to ensure 100% html2canvas reliability) */}
        <div
          ref={captureRef}
          className={`line-chat-container ${containerStyleClass}`}
          style={{backgroundColor: natureBgColor}}
        >
          {/* LINE Header */}
          <div className="line-header">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl capture-avatar-pill p-1.5 rounded-full shrink-0">
                {lineAvatar}
              </span>
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-bold tracking-wide truncate">
                  {roomTitle}
                </div>
                <div
                  className="text-xs truncate"
                  style={{
                    color:
                      lineStyle === 'mario'
                        ? '#fde047'
                        : lineStyle === 'candy'
                          ? '#fde68a'
                          : '#f8c6d4',
                    fontWeight: lineStyle === 'nature' ? 400 : 700,
                  }}
                >
                  {subStatus}
                </div>
              </div>
            </div>
            <span
              className={`text-xs px-2.5 py-1 rounded-full shrink-0 whitespace-nowrap ${
                lineStyle === 'mario'
                  ? 'capture-badge-mario'
                  : lineStyle === 'candy'
                    ? 'capture-badge-candy'
                    : 'capture-badge-nature'
              }`}
            >
              {badgeText}
            </span>
          </div>

          {/* LINE Body */}
          <div className="p-4 flex gap-3 items-start relative">
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center text-2xl capture-sender-avatar shrink-0 select-none"
              style={{
                backgroundColor:
                  lineStyle === 'mario'
                    ? '#fef08a'
                    : lineStyle === 'candy'
                      ? '#fef3c7'
                      : '#fff7f9',
                borderWidth: '2px',
                borderStyle: 'solid',
                borderColor:
                  lineStyle === 'mario'
                    ? '#dc2626'
                    : lineStyle === 'candy'
                      ? '#b91c1c'
                      : '#ebc3ce',
              }}
            >
              {senderAvatar}
            </div>
            <div className="max-w-[calc(100%-56px)] w-full">
              <div className="text-xs text-[#fff9fb] mb-1 font-bold capture-text-shadow flex items-center gap-1.5">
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
              <div className="text-[11px] text-[#fff7f9] mt-1 text-right font-medium capture-text-shadow tabular-nums">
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
      {(isGenerating || generatedBlobUrl || captureError) && (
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
          {generatedBlobUrl && (
            <>
              <div className="text-sm sm:text-base mb-3">
                {isMobile
                  ? '👇 水彩報告圖已生成！可長按圖片儲存、下載或直接分享'
                  : '👇 水彩報告圖已生成！點擊下方按鈕即可下載 PNG 圖片'}
              </div>
              <div className="flex flex-col items-center gap-3">
                <img
                  src={generatedBlobUrl}
                  alt="生成的 LINE 餐點報告截圖"
                  className="w-full max-w-md rounded-2xl shadow-xl border-4 border-white"
                  referrerPolicy="no-referrer"
                />
                <div className="flex flex-wrap justify-center gap-2.5">
                  <a
                    href={generatedBlobUrl}
                    download={fileName}
                    rel="noopener"
                    className="inline-flex items-center gap-1.5 bg-[#b8627a] hover:bg-[#9e4f65] text-white font-black px-5 py-2.5 rounded-full shadow-md transition-all text-sm cursor-pointer min-h-[44px]"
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
