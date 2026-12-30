import React from 'react';

interface LoadingScreenProps {
  progress: number; // 0..100
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ progress }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center bg-slate-950 text-white p-6 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-red-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-amber-500/10 blur-3xl" />

      <div className="relative z-10 flex flex-col items-center max-w-sm w-full text-center">
        <div className="w-20 h-20 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-4xl mb-4 shadow-lg shadow-red-600/20 animate-bounce">
          🚆
        </div>

        <h1 className="text-3xl font-black tracking-tight mb-1">
          KRL <span className="text-red-500">RUSH</span>
        </h1>
        <p className="text-xs text-slate-400 mb-6">
          Menyiapkan peron, gerbong, dan kartu KMT...
        </p>

        <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700 p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-red-500 via-amber-400 to-yellow-300 transition-all duration-150"
            style={{ width: `${clamped}%` }}
          />
        </div>

        <span className="mt-2.5 text-xs font-mono font-bold text-slate-300">
          {clamped}%
        </span>
      </div>
    </div>
  );
};
