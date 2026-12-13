import React, {useState} from 'react';
import {Download, Share, Smartphone} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void install()}
        className="flex items-center gap-1.5 rounded-xl bg-[#b8627a] hover:bg-[#a15067] text-white font-bold px-3.5 py-2 text-xs sm:text-sm shadow transition-all cursor-pointer active:scale-95 border border-white/25 whitespace-nowrap shrink-0 min-h-[40px]"
      >
        <Download className="w-4 h-4" />
        安裝到主畫面
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="flex items-center gap-1.5 rounded-xl bg-[#b8627a] hover:bg-[#a15067] text-white font-bold px-3.5 py-2 text-xs sm:text-sm shadow transition-all cursor-pointer active:scale-95 border border-white/25 whitespace-nowrap shrink-0 min-h-[40px]"
        >
          <Smartphone className="w-4 h-4" />
          加入主畫面
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#362229]/50 backdrop-blur-xs p-4">
            <div className="w-full max-w-sm rounded-3xl bg-[#fffdfd] border-4 border-[#d48c9f] p-6 shadow-2xl modal-pop text-left">
              <h3 className="text-lg font-black text-[#593541] serif-title">
                在 iPhone / iPad 安裝 PWA
              </h3>
              <ol className="mt-3 space-y-2.5 text-sm font-bold text-[#6e4b56] leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="shrink-0 font-black text-[#b8627a]">1.</span>
                  <span>
                    點擊 Safari 工具列上的{' '}
                    <span className="inline-flex items-center gap-1 text-[#b8627a]">
                      <Share className="w-4 h-4" /> 分享
                    </span>{' '}
                    按鈕。
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="shrink-0 font-black text-[#b8627a]">2.</span>
                  <span>向下滑動並選擇「加入主畫面」。</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="shrink-0 font-black text-[#b8627a]">3.</span>
                  <span>點擊右上角「新增」，即可離線開啟餐點份數系統。</span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-5 w-full rounded-full bg-[#b8627a] hover:bg-[#a15067] py-2.5 text-sm font-black text-white transition-colors cursor-pointer min-h-[44px]"
              >
                我知道了
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
