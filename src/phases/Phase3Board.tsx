import React, { useEffect, useRef, useState } from 'react';
import { audioManager } from '../engine/audio';
import { FloatingItem, FloatingText } from '../components/FloatingText';

interface Phase3BoardProps {
  doorTimerSeconds?: number;
  paused?: boolean;
  onComboIncrement?: () => void;
  onComplete: (scoreDelta: number) => void;
}

export const Phase3Board: React.FC<Phase3BoardProps> = ({
  doorTimerSeconds = 6.0,
  paused = false,
  onComboIncrement,
  onComplete,
}) => {
  const [timeLeft, setTimeLeft] = useState(doorTimerSeconds);
  const [gapX, setGapX] = useState(50);
  const [floaters, setFloaters] = useState<FloatingItem[]>([]);
  const completedRef = useRef(false);
  const warnedChimeRef = useRef(false);
  const pausedRef = useRef(paused);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    audioManager.playDoorChime();
    audioManager.announce('Hati-hati, pintu akan segera ditutup.');

    const timer = setInterval(() => {
      if (pausedRef.current) return;
      setTimeLeft((t) => {
        const next = +(t - 0.1).toFixed(1);
        if (next <= 2.0 && !warnedChimeRef.current) {
          warnedChimeRef.current = true;
          audioManager.playDoorChime();
        }
        if (t <= 0.1) {
          clearInterval(timer);
          if (!completedRef.current) {
            completedRef.current = true;
            setTimeout(() => onComplete(80), 0);
          }
          return 0;
        }
        return next;
      });
    }, 100);

    const mover = setInterval(() => {
      if (pausedRef.current) return;
      setGapX(32 + Math.random() * 36);
    }, 900);

    return () => {
      clearInterval(timer);
      clearInterval(mover);
    };
  }, [onComplete]);

  const handleEnterGap = () => {
    if (pausedRef.current || completedRef.current) return;
    completedRef.current = true;
    audioManager.playTapOk();
    onComboIncrement?.();
    setFloaters([{ id: Date.now(), text: 'MASUK!', color: 'green', x: gapX, y: 45 }]);
    onComplete(Math.round(150 + timeLeft * 20));
  };

  // Progres pintu menutup: 0 (terbuka penuh) -> 1 (tertutup rapat di 0.0s)
  const closeProgress = Math.min(
    1,
    Math.max(0, (doorTimerSeconds - timeLeft) / doorTimerSeconds)
  );
  const leftDoorTranslate = -72 + closeProgress * 92; // -72% -> +20%
  const rightDoorTranslate = 72 - closeProgress * 92; // +72% -> -20%

  return (
    <div className="relative w-full h-full flex items-center justify-center overflow-hidden bg-slate-900 select-none">
      <img
        src="/assets/bg/bg_pintu_gerbong.webp"
        alt="Pintu Gerbong KRL"
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-slate-950/35" />

      {/* Pintu KRL Kiri & Kanan yang bergeser menutup ke tengah */}
      <img
        src="/assets/sprites/pintu_krl_kiri.png"
        alt="Pintu KRL Kiri"
        draggable={false}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        style={{ transform: `translateX(${leftDoorTranslate}%)` }}
        className="pointer-events-none absolute top-0 bottom-0 right-1/2 h-full w-auto max-w-none object-contain z-10 transition-transform duration-100 ease-linear drop-shadow-[8px_0_24px_rgba(0,0,0,0.65)]"
      />
      <img
        src="/assets/sprites/pintu_krl_kanan.png"
        alt="Pintu KRL Kanan"
        draggable={false}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
        style={{ transform: `translateX(${rightDoorTranslate}%)` }}
        className="pointer-events-none absolute top-0 bottom-0 left-1/2 h-full w-auto max-w-none object-contain z-10 transition-transform duration-100 ease-linear drop-shadow-[-8px_0_24px_rgba(0,0,0,0.65)]"
      />

      <div className="absolute top-28 left-1/2 -translate-x-1/2 z-30 px-6 py-2.5 rounded-2xl bg-red-600/90 text-white font-bold text-sm shadow-xl">
        🚪 Pintu Menutup dalam {timeLeft.toFixed(1)} detik! Klik Celah Hijau!
      </div>

      <FloatingText items={floaters} />

      <button
        onClick={handleEnterGap}
        style={{ left: `${gapX}%` }}
        className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-8 py-10 rounded-3xl bg-emerald-500/35 hover:bg-emerald-500/55 border-4 border-emerald-300 text-white font-black text-lg shadow-2xl backdrop-blur-xs transition-all duration-300 cursor-pointer"
      >
        MASUK SINI!
      </button>
    </div>
  );
};
