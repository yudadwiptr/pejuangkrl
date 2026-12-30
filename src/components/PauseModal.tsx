import React from 'react';

interface PauseModalProps {
  onResume: () => void;
  onRestart: () => void;
  onBackToMenu: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  onResume,
  onRestart,
  onBackToMenu,
}) => {
  return (
    <div className="absolute inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6">
      <div className="max-w-sm w-full p-7 rounded-3xl bg-slate-900 border border-slate-700/80 shadow-2xl text-center text-white">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 text-2xl mb-3">
          ⏸️
        </div>
        <h2 className="text-2xl font-black tracking-tight mb-1">
          Perjalanan Dijeda
        </h2>
        <p className="text-xs text-slate-400 mb-6">
          Tekan <kbd className="px-1.5 py-0.5 bg-slate-800 rounded text-slate-200">Esc</kbd> atau klik Lanjutkan untuk kembali ke KRL.
        </p>

        <div className="flex flex-col gap-2.5">
          <button
            onClick={onResume}
            className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 font-bold text-sm md:text-base text-white shadow-lg shadow-emerald-900/30 transition cursor-pointer"
          >
            ▶️ Lanjutkan
          </button>
          <button
            onClick={onRestart}
            className="w-full py-3 rounded-xl bg-red-600 hover:bg-red-500 font-bold text-sm md:text-base text-white transition cursor-pointer"
          >
            🔄 Ulangi Perjalanan
          </button>
          <button
            onClick={onBackToMenu}
            className="w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 font-bold text-sm md:text-base text-slate-100 transition cursor-pointer"
          >
            🏠 Kembali ke Menu
          </button>
        </div>
      </div>
    </div>
  );
};
