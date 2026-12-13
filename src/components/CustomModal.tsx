import React from 'react';

export interface ModalState {
  open: boolean;
  icon: string;
  title: string;
  message: string;
  isConfirm: boolean;
  confirmLabel?: string;
  onConfirm?: () => void;
}

interface CustomModalProps {
  modal: ModalState;
  onClose: () => void;
}

export const CustomModal: React.FC<CustomModalProps> = ({modal, onClose}) => {
  if (!modal.open) return null;

  return (
    <div
      className="fixed inset-0 bg-[#362229]/45 backdrop-blur-xs z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#fffdfd] border-4 border-[#d48c9f] rounded-3xl max-w-sm w-full p-6 shadow-2xl modal-pop text-center">
        <div className="text-5xl mb-3">{modal.icon}</div>
        <h3 className="text-xl font-black text-[#593541] serif-title mb-2">
          {modal.title}
        </h3>
        <p className="text-[#6e4b56] font-bold mb-6 text-sm leading-relaxed">
          {modal.message}
        </p>
        <div className="flex gap-3 justify-center">
          {modal.isConfirm ? (
            <>
              <button
                type="button"
                onClick={onClose}
                className="bg-[#dfe6df] hover:bg-[#cfd9cf] text-[#3a4d3f] font-black px-5 py-2.5 rounded-full transition-all cursor-pointer min-h-[44px]"
              >
                取消
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  modal.onConfirm?.();
                }}
                className="bg-[#a85548] hover:bg-[#8f4438] text-white font-black px-5 py-2.5 rounded-full shadow-md transition-all cursor-pointer min-h-[44px]"
              >
                {modal.confirmLabel || '確定'}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="bg-[#52795c] hover:bg-[#41634a] text-white font-black px-6 py-2.5 rounded-full shadow-md transition-all cursor-pointer min-h-[44px]"
            >
              我知道了
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
