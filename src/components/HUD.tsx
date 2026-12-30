import React from 'react';

interface HUDProps {
  timeLeft: string;
  stamina: number;
  currentPhase: number;
  phaseLabel: string;
  score: number;
  combo: number;
  comboMultiplier: number;
  muted: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onPause: () => void;
}

export const HUD: React.FC<HUDProps> = ({
  timeLeft,
  stamina,
  currentPhase,
  phaseLabel,
  score,
  combo,
  comboMultiplier,
  muted,
  onToggleMute,
  onToggleFullscreen,
  onPause,
}) => {
  return (
    <header className="absolute top-0 left-0 right-0 z-30 px-6 py-3 bg-gradient-to-b from-slate-950/90 via-slate-950/60 to-transparent text-white flex items-center justify-between gap-4">
      <div className="flex items-center gap-4 md:gap-6">
        <div className="bg-slate-900/80 border border-slate-700/70 rounded-xl px-4 py-1.5 backdrop-blur-sm">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
            Jam Kantor
          </span>
          <span className="font-mono font-bold text-lg text-yellow-400">
            {timeLeft}
          </span>
        </div>

        <div className="w-40 md:w-44 bg-slate-900/80 border border-slate-700/70 rounded-xl px-4 py-1.5 backdrop-blur-sm">
          <div className="flex justify-between text-[10px] uppercase tracking-wider text-slate-400 mb-1">
            <span>Stamina</span>
            <span className="text-emerald-400 font-semibold">
              {Math.round(stamina)}%
            </span>
          </div>
          <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-150 ${
                stamina > 50
                  ? 'bg-emerald-400'
                  : stamina > 25
                    ? 'bg-yellow-400'
                    : 'bg-red-500'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, stamina))}%` }}
            />
          </div>
        </div>
      </div>

      <div className="hidden md:flex flex-col items-center bg-slate-900/80 border border-slate-700/70 rounded-xl px-5 py-1.5 backdrop-blur-sm">
        <span className="text-[10px] uppercase tracking-widest text-slate-400">
          Fase {currentPhase} / 4
        </span>
        <span className="font-bold text-sm text-white">{phaseLabel}</span>
      </div>

      <div className="flex items-center gap-2.5">
        {combo >= 2 && (
          <div
            className={`px-3 py-1.5 rounded-xl border font-black text-xs tracking-wider uppercase shadow-lg animate-pulse ${
              combo >= 4
                ? 'bg-gradient-to-r from-orange-500/90 to-red-600/90 border-amber-300 text-white shadow-orange-500/35'
                : 'bg-amber-500/25 border-amber-400 text-amber-200 shadow-amber-500/20'
            }`}
          >
            🔥 COMBO x{comboMultiplier}
          </div>
        )}

        <div className="bg-slate-900/80 border border-slate-700/70 rounded-xl px-3.5 py-1.5 text-right backdrop-blur-sm">
          <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
            Skor
          </span>
          <span className="font-mono font-bold text-lg text-white">{score}</span>
        </div>

        <button
          onClick={onToggleMute}
          className="h-11 w-11 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:bg-slate-800 flex items-center justify-center text-lg transition cursor-pointer"
          title={muted ? 'Nyalakan Suara' : 'Matikan Suara'}
        >
          {muted ? '🔇' : '🔊'}
        </button>
        <button
          onClick={onToggleFullscreen}
          className="h-11 w-11 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:bg-slate-800 flex items-center justify-center text-lg transition cursor-pointer"
          title="Layar Penuh (Fullscreen)"
        >
          ⛶
        </button>
        <button
          onClick={onPause}
          className="h-11 w-11 rounded-xl bg-slate-900/80 border border-slate-700/70 hover:bg-slate-800 flex items-center justify-center text-lg transition cursor-pointer"
          title="Jeda Perjalanan (Esc)"
        >
          ⏸️
        </button>
      </div>
    </header>
  );
};
